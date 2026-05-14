import Course from "../models/Course.js";
import Order from "../models/Order.js";
import User from "../models/User.js";
import { hydrateCourseContent } from "../utils/courseContent.js";

const ensureProgressEntry = (user, courseId, courseDoc) => {
  if (!user.courseProgress) {
    user.courseProgress = [];
  }

  const existingProgress = user.courseProgress.find(
    (item) => item.course.toString() === courseId.toString()
  );

  if (existingProgress) {
    return existingProgress;
  }

  const hydrated = hydrateCourseContent(courseDoc);
  const firstLessonId = hydrated.modules?.[0]?.lessons?.[0]?.id || null;

  user.courseProgress.push({
    course: courseId,
    completedLessons: [],
    currentLessonId: firstLessonId,
    lastAccessedAt: new Date(),
    completedAt: null,
  });
};

const enrollUserInCourse = async (userId, courseId) => {
  const user = await User.findById(userId);
  const course = await Course.findById(courseId);

  if (!user || !course) {
    return;
  }

  if (!user.enrolledCourses) {
    user.enrolledCourses = [];
  }

  const isEnrolled = user.enrolledCourses.some(
    (id) => id.toString() === courseId.toString()
  );

  if (!isEnrolled) {
    user.enrolledCourses.push(courseId);
  }

  ensureProgressEntry(user, courseId, course);
  await user.save();
};

const revokeUserCourseAccess = async (userId, courseId, orderId) => {
  const stillHasPaidOrder = await Order.exists({
    _id: { $ne: orderId },
    userId,
    courseId,
    status: "paid",
  });

  if (stillHasPaidOrder) {
    return;
  }

  const user = await User.findById(userId);
  if (!user) {
    return;
  }

  user.enrolledCourses = (user.enrolledCourses || []).filter(
    (id) => id.toString() !== courseId.toString()
  );
  user.courseProgress = (user.courseProgress || []).filter(
    (item) => item.course.toString() !== courseId.toString()
  );
  await user.save();
};

export const createOrder = async (req, res) => {
  try {
    const userId = req.user._id;

    if (req.user.role !== "user") {
      return res.status(403).json({ message: "Only learner accounts can submit payments." });
    }

    const {
      courseId,
      paymentMethod = "bank_transfer",
      paymentReference = "",
      payerName = "",
      payerBank = "",
      transferTime = "",
      note = "",
    } = req.body;

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    if (!paymentReference.trim()) {
      return res.status(400).json({ message: "Payment reference is required" });
    }

    if (!payerName.trim()) {
      return res.status(400).json({ message: "Payer name is required" });
    }

    if (!req.file) {
      return res.status(400).json({ message: "Payment proof image or PDF is required" });
    }

    const proofImage = {
      url: `/uploads/payment-proofs/${req.file.filename}`,
      fileName: req.file.originalname,
      mimeType: req.file.mimetype,
      size: req.file.size,
      uploadedAt: new Date(),
    };

    const parsedTransferTime = transferTime ? new Date(transferTime) : null;

    const user = await User.findById(userId).select("enrolledCourses");
    const isAlreadyEnrolled = user?.enrolledCourses?.some(
      (id) => id.toString() === courseId.toString()
    );

    if (isAlreadyEnrolled) {
      return res.status(200).json({
        message: "This course is already available in your learning hub",
      });
    }

    const existingPaidOrder = await Order.findOne({
      userId,
      courseId,
      status: "paid",
    });

    if (existingPaidOrder) {
      return res.status(200).json({
        message: "This course is already paid and enrolled",
        order: existingPaidOrder,
      });
    }

    const existingPendingOrder = await Order.findOne({
      userId,
      courseId,
      status: "pending",
    });

    if (existingPendingOrder) {
      existingPendingOrder.paymentMethod = paymentMethod;
      existingPendingOrder.paymentReference = paymentReference || existingPendingOrder.paymentReference;
      existingPendingOrder.payerName = payerName.trim();
      existingPendingOrder.payerBank = payerBank.trim();
      existingPendingOrder.transferTime =
        parsedTransferTime && !Number.isNaN(parsedTransferTime.getTime()) ? parsedTransferTime : null;
      existingPendingOrder.proofImage = proofImage;
      existingPendingOrder.note = note;
      existingPendingOrder.amount = course.price || 0;
      await existingPendingOrder.save();
      await existingPendingOrder.populate([
        { path: "userId", select: "name email" },
        { path: "courseId", select: "title price image instructor" },
      ]);

      return res.status(200).json({
        message: "Payment is waiting for admin confirmation",
        order: existingPendingOrder,
      });
    }

    const order = await Order.create({
      userId,
      courseId,
      amount: course.price || 0,
      status: "pending",
      paymentMethod,
      paymentReference,
      payerName: payerName.trim(),
      payerBank: payerBank.trim(),
      transferTime:
        parsedTransferTime && !Number.isNaN(parsedTransferTime.getTime()) ? parsedTransferTime : null,
      proofImage,
      paidAt: null,
      note,
    });

    await order.populate([
      { path: "userId", select: "name email" },
      { path: "courseId", select: "title price image instructor" },
    ]);

    res.status(201).json({
      message: "Payment submitted and waiting for admin confirmation",
      order,
    });
  } catch (error) {
    console.error("Error creating order:", error);
    res.status(500).json({ message: "Server error while creating order" });
  }
};

export const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.user._id })
      .populate("courseId", "title price image instructor")
      .sort({ createdAt: -1 });

    res.json({ orders });
  } catch (error) {
    res.status(500).json({ message: "Server error while loading orders" });
  }
};

export const getAdminOrders = async (req, res) => {
  try {
    const { status, search } = req.query;
    const query = status && status !== "all" ? { status } : {};

    const orders = await Order.find(query)
      .populate("userId", "name email role")
      .populate("courseId", "title price image instructor")
      .sort({ createdAt: -1 });

    const validOrders = orders.filter(
      (order) => order.userId?.role === "user" && order.courseId
    );

    const normalizedSearch = (search || "").trim().toLowerCase();
    const filteredOrders = normalizedSearch
      ? validOrders.filter((order) => {
          const user = order.userId || {};
          const course = order.courseId || {};
          return [user.name, user.email, course.title, order.paymentReference, order.payerName, order.payerBank]
            .filter(Boolean)
            .some((value) => value.toLowerCase().includes(normalizedSearch));
        })
      : validOrders;

    const summary = Object.values(
      filteredOrders.reduce((groups, order) => {
        const key = order.status;
        groups[key] = groups[key] || { _id: key, count: 0, revenue: 0 };
        groups[key].count += 1;
        groups[key].revenue += key === "paid" ? order.amount || 0 : 0;
        return groups;
      }, {})
    );

    res.json({
      orders: filteredOrders,
      summary,
    });
  } catch (error) {
    console.error("Error loading admin orders:", error);
    res.status(500).json({ message: "Server error while loading orders" });
  }
};

export const updateOrderStatus = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { status, note = "" } = req.body;

    if (!["pending", "paid", "cancelled", "refunded"].includes(status)) {
      return res.status(400).json({ message: "Invalid order status" });
    }

    const order = await Order.findById(orderId)
      .populate("userId", "name email role")
      .populate("courseId", "title price image instructor");
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    if (order.userId?.role !== "user" || !order.courseId) {
      return res.status(400).json({
        message: "This order is linked to a deleted user or course and cannot be managed.",
      });
    }

    const previousStatus = order.status;
    order.status = status;
    order.note = note;
    order.paidAt = status === "paid" ? order.paidAt || new Date() : order.paidAt;
    order.verifiedBy = req.user._id;
    order.verifiedAt = new Date();
    await order.save();

    if (status === "paid") {
      await enrollUserInCourse(order.userId._id, order.courseId._id);
    } else if (previousStatus === "paid" && ["cancelled", "refunded"].includes(status)) {
      await revokeUserCourseAccess(order.userId._id, order.courseId._id, order._id);
    }

    await order.populate([
      { path: "userId", select: "name email" },
      { path: "courseId", select: "title price image instructor" },
    ]);

    res.json({
      message: "Order status updated successfully",
      order,
    });
  } catch (error) {
    console.error("Error updating order:", error);
    res.status(500).json({ message: "Server error while updating order" });
  }
};
