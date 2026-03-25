import User from "../models/User.js";
import Course from "../models/Course.js";
import Order from "../models/Order.js";

// 🧩 Lấy thống kê cho trang Admin Dashboard
export const getAdminStats = async (req, res) => {
  try {
    // ✅ Chỉ admin mới có quyền xem
    if (!req.user || req.user.role !== "admin") {
      return res
        .status(403)
        .json({ message: "🚫 Chỉ admin mới có quyền truy cập thống kê!" });
    }

    // 🔹 Tổng số người dùng
    const totalUsers = await User.countDocuments();

    // 🔹 Tổng số khóa học
    const totalCourses = await Course.countDocuments();

    // 🔹 Tổng doanh thu (nếu có bảng Order)
    const totalRevenueAgg = await Order.aggregate([
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]);
    const totalRevenue = totalRevenueAgg[0]?.total || 0;

    // 🔹 5 người dùng mới nhất
    const recentUsers = await User.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .select("name email role createdAt");

    res.json({
      success: true,
      message: "Lấy dữ liệu thống kê thành công",
      stats: {
        totalUsers,
        totalCourses,
        totalRevenue,
        recentUsers,
      },
    });
  } catch (error) {
    console.error("❌ Lỗi khi lấy thống kê admin:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi server khi lấy thống kê admin",
      error: error.message,
    });
  }
};
