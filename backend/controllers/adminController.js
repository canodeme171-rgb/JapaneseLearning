import User from "../models/User.js";
import Course from "../models/Course.js";
import Order from "../models/Order.js";
import LessonStudySession from "../models/LessonStudySession.js";

const existingLearnerLookup = [
  {
    $lookup: {
      from: "users",
      localField: "userId",
      foreignField: "_id",
      as: "learner",
    },
  },
  { $unwind: "$learner" },
  { $match: { "learner.role": "user" } },
];

const existingCourseLookup = [
  {
    $lookup: {
      from: "courses",
      localField: "courseId",
      foreignField: "_id",
      as: "course",
    },
  },
  { $unwind: "$course" },
];

const countAggregate = (rows) => rows[0]?.count || 0;

const getCourseLessonIds = (course) =>
  (course.modules || []).flatMap((module) => (module.lessons || []).map((lesson) => lesson.id)).filter(Boolean);

export const getCourseStats = async (req, res) => {
  try {
    const courses = await Course.find().sort({ createdAt: -1 });
    
    const courseStats = await Promise.all(
      courses.map(async (course) => {
        const revenueAgg = await Order.aggregate([
          {
            $match: {
              courseId: course._id,
              status: "paid",
            },
          },
          ...existingLearnerLookup,
          {
            $group: {
              _id: null,
              total: { $sum: "$amount" },
            },
          },
        ]);
        const revenue = revenueAgg[0]?.total || 0;
        const validEnrollments = await Order.aggregate([
          {
            $match: {
              courseId: course._id,
              status: "paid",
            },
          },
          ...existingLearnerLookup,
          { $count: "count" },
        ]);
        
        return {
          _id: course._id,
          title: course.title,
          instructor: course.instructor,
          level: course.level,
          price: course.price,
          image: course.image,
          isFeatured: course.isFeatured,
          modules: course.modules?.length || 0,
          lessons: (course.modules || []).reduce(
            (total, mod) => total + (mod.lessons?.length || 0),
            0
          ),
          enrollments: countAggregate(validEnrollments),
          revenue,
        };
      })
    );
    
    res.json({
      success: true,
      message: "Course statistics loaded successfully",
      stats: courseStats,
    });
  } catch (error) {
    console.error("Error loading course statistics:", error);
    res.status(500).json({
      success: false,
      message: "Server error while loading course statistics",
      error: error.message,
    });
  }
};

export const getAdminStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({ role: "user" });
    const totalCourses = await Course.countDocuments();

    const totalRevenueAgg = await Order.aggregate([
      { $match: { status: "paid" } },
      ...existingLearnerLookup,
      ...existingCourseLookup,
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]);
    const totalRevenue = totalRevenueAgg[0]?.total || 0;
    const totalOrdersAgg = await Order.aggregate([
      ...existingLearnerLookup,
      ...existingCourseLookup,
      { $count: "count" },
    ]);
    const pendingOrdersAgg = await Order.aggregate([
      { $match: { status: "pending" } },
      ...existingLearnerLookup,
      ...existingCourseLookup,
      { $count: "count" },
    ]);
    const paidOrdersAgg = await Order.aggregate([
      { $match: { status: "paid" } },
      ...existingLearnerLookup,
      ...existingCourseLookup,
      { $count: "count" },
    ]);
    const totalOrders = countAggregate(totalOrdersAgg);
    const pendingOrders = countAggregate(pendingOrdersAgg);
    const paidOrders = countAggregate(paidOrdersAgg);

    const courseSales = await Order.aggregate([
      { $match: { status: "paid" } },
      ...existingLearnerLookup,
      ...existingCourseLookup,
      {
        $group: {
          _id: "$courseId",
          course: { $first: "$course" },
          revenue: { $sum: "$amount" },
          enrollments: { $sum: 1 },
        },
      },
      { $sort: { revenue: -1 } },
      {
        $project: {
          _id: 0,
          courseId: "$_id",
          title: "$course.title",
          instructor: "$course.instructor",
          image: "$course.image",
          price: "$course.price",
          revenue: 1,
          enrollments: 1,
        },
      },
    ]);

    const enrollmentByCourse = new Map(
      courseSales.map((item) => [String(item.courseId), item.enrollments])
    );
    const topRevenueCourses = courseSales.slice(0, 5);

    const longestLessons = await LessonStudySession.aggregate([
      ...existingLearnerLookup,
      ...existingCourseLookup,
      {
        $group: {
          _id: { courseId: "$courseId", lessonId: "$lessonId" },
          courseId: { $first: "$courseId" },
          lessonId: { $first: "$lessonId" },
          courseTitle: { $last: "$courseTitle" },
          moduleTitle: { $last: "$moduleTitle" },
          lessonTitle: { $last: "$lessonTitle" },
          totalStudySeconds: { $sum: "$durationSeconds" },
          sessionCount: { $sum: 1 },
          learnerIds: { $addToSet: "$userId" },
        },
      },
      { $sort: { totalStudySeconds: -1 } },
      { $limit: 5 },
      {
        $project: {
          _id: 0,
          courseId: 1,
          lessonId: 1,
          courseTitle: 1,
          moduleTitle: 1,
          lessonTitle: 1,
          totalStudySeconds: 1,
          sessionCount: 1,
          learnerCount: { $size: "$learnerIds" },
        },
      },
    ]);

    const longestCourseStudyTime = await LessonStudySession.aggregate([
      ...existingLearnerLookup,
      ...existingCourseLookup,
      {
        $group: {
          _id: "$courseId",
          courseId: { $first: "$courseId" },
          title: { $last: "$courseTitle" },
          totalStudySeconds: { $sum: "$durationSeconds" },
          lessonIds: { $addToSet: "$lessonId" },
          learnerIds: { $addToSet: "$userId" },
          sessionCount: { $sum: 1 },
        },
      },
      { $sort: { totalStudySeconds: -1 } },
      { $limit: 5 },
      {
        $project: {
          _id: 0,
          courseId: 1,
          title: 1,
          totalStudySeconds: 1,
          studiedLessonCount: { $size: "$lessonIds" },
          learnerCount: { $size: "$learnerIds" },
          sessionCount: 1,
        },
      },
    ]);

    const courseStudyRows = longestCourseStudyTime.map((course) => ({
      ...course,
      enrollments: enrollmentByCourse.get(String(course.courseId)) || 0,
    }));

    const recentUsers = await User.find({ role: "user" })
      .sort({ createdAt: -1 })
      .limit(5)
      .select("name email role createdAt");

    res.json({
      success: true,
      message: "Dashboard statistics loaded successfully",
      stats: {
        totalUsers,
        totalCourses,
        totalRevenue,
        totalOrders,
        pendingOrders,
        paidOrders,
        recentUsers,
        topRevenueCourses,
        longestLessons,
        longestCourseStudyTime: courseStudyRows,
      },
    });
  } catch (error) {
    console.error("Error loading admin statistics:", error);
    res.status(500).json({
      success: false,
      message: "Server error while loading admin statistics",
      error: error.message,
    });
  }
};

export const getUsersWithStats = async (req, res) => {
  try {
    const users = await User.find({ role: "user" })
      .select("name email enrolledCourses createdAt")
      .populate("enrolledCourses", "title")
      .sort({ createdAt: -1 });

    const usersWithStats = await Promise.all(
      users.map(async (user) => {
        const paidOrdersAgg = await Order.aggregate([
          {
            $match: {
              userId: user._id,
              status: "paid",
            },
          },
          ...existingCourseLookup,
          {
            $group: {
              _id: null,
              count: { $sum: 1 },
              total: { $sum: "$amount" },
            },
          },
        ]);
        const totalSpentAgg = await Order.aggregate([
          {
            $match: {
              userId: user._id,
            },
          },
          ...existingCourseLookup,
          {
            $group: {
              _id: null,
              count: { $sum: 1 },
            },
          },
        ]);
        const paidStats = paidOrdersAgg[0] || {};
        const orderStats = totalSpentAgg[0] || {};
        const validEnrolledCourses = (user.enrolledCourses || []).filter(Boolean);

        return {
          _id: user._id,
          name: user.name,
          email: user.email,
          enrolledCoursesCount: validEnrolledCourses.length,
          purchaseCount: orderStats.count || 0,
          paidPurchaseCount: paidStats.count || 0,
          totalSpent: paidStats.total || 0,
          joinedAt: user.createdAt,
        };
      })
    );

    res.json({
      success: true,
      message: "Users loaded successfully",
      users: usersWithStats,
    });
  } catch (error) {
    console.error("Error loading users:", error);
    res.status(500).json({
      success: false,
      message: "Server error while loading users",
      error: error.message,
    });
  }
};

export const getUserDetail = async (req, res) => {
  try {
    const { userId } = req.params;
    
    const user = await User.findById(userId)
      .populate("enrolledCourses", "title price image level instructor modules");
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const orders = await Order.find({ userId: user._id.toString() })
      .populate("courseId", "title price image instructor")
      .sort({ createdAt: -1 });
    const validOrders = orders.filter((order) => order.courseId);

    const courseProgress = user.courseProgress || [];

    const enrolledCoursesDetail = (user.enrolledCourses || []).map((course) => {
      const progress = courseProgress.find(
        (p) => p.course.toString() === course._id.toString()
      );
      const lessonIds = getCourseLessonIds(course);
      const validCompletedLessons = [...new Set(progress?.completedLessons || [])].filter((lessonId) =>
        lessonIds.includes(lessonId)
      );
      const totalLessons = lessonIds.length;
      const progressPercent = totalLessons
        ? Math.min(100, Math.round((validCompletedLessons.length / totalLessons) * 100))
        : 0;

      return {
        _id: course._id,
        title: course.title,
        price: course.price,
        image: course.image,
        level: course.level,
        instructor: course.instructor,
        completedLessons: validCompletedLessons.length,
        totalLessons,
        progressPercent,
        completedLessonIds: validCompletedLessons,
        currentLessonId: progress?.currentLessonId || null,
        lastAccessedAt: progress?.lastAccessedAt,
        completedAt: progress?.completedAt || (progressPercent === 100 ? new Date() : null),
        status: progressPercent === 100 ? "completed" : progressPercent > 0 ? "in_progress" : "not_started",
      };
    });

    res.json({
      success: true,
      message: "User details loaded successfully",
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
        enrolledCourses: enrolledCoursesDetail,
        enrollmentCount: enrolledCoursesDetail.length,
        purchaseHistory: validOrders,
        purchaseCount: validOrders.length,
        paidPurchaseCount: validOrders.filter((order) => order.status === "paid").length,
        totalSpent: validOrders
          .filter((order) => order.status === "paid")
          .reduce((sum, order) => sum + order.amount, 0),
      },
    });
  } catch (error) {
    console.error("Error loading user detail:", error);
    res.status(500).json({
      success: false,
      message: "Server error while loading user detail",
      error: error.message,
    });
  }
};
