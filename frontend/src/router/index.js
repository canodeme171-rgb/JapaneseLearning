import { createRouter, createWebHistory } from "vue-router";

// 🏠 Import các trang chính
import Home from "../pages/Home.vue";
import Login from "../pages/Login.vue";
import Register from "../pages/Register.vue";
import Profile from "../pages/Profile.vue";
import Courses from "../pages/Courses.vue";
import NotFound from "../pages/NotFound.vue";

// 🧭 Import trang Admin
import AdminDashboard from "../pages/admin/AdminDashboard.vue";

const routes = [
  // Trang chủ
  { path: "/", component: Home },

  // Trang khóa học
  { path: "/courses", component: Courses },

  // Trang chi tiết khóa học
  {
    path: "/courses/:id",
    name: "CourseDetail",
    component: () => import("../pages/CourseDetail.vue"),
  },

  // Đăng nhập & đăng ký
  { path: "/login", component: Login },
  { path: "/register", component: Register },

  // ✅ Trang thanh toán
  {
    path: "/payment/:id",
    name: "Payment",
    component: () => import("@/pages/Payment.vue"),
    meta: { requiresAuth: true },
  },

  // Trang cá nhân
  {
    path: "/profile",
    component: Profile,
    meta: { requiresAuth: true },
  },

  // Trang quản trị viên
  {
    path: "/admin/dashboard",
    component: AdminDashboard,
    meta: { requiresAuth: true, role: "admin" },
  },

  // Trang không tìm thấy
  { path: "/:pathMatch(.*)*", component: NotFound },
];

// ⚙️ Khởi tạo router
const router = createRouter({
  history: createWebHistory(),
  routes,
});

// 🧩 Middleware bảo vệ route
router.beforeEach((to, from, next) => {
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user"));

  // Nếu route cần đăng nhập mà chưa có token
  if (to.meta.requiresAuth && !token) {
    alert("Vui lòng đăng nhập để truy cập trang này!");
    return next("/login");
  }

  // Nếu route là admin mà user không phải admin
  if (to.meta.role === "admin" && user?.role !== "admin") {
    alert("Bạn không có quyền truy cập trang quản trị!");
    return next("/profile");
  }

  next();
});

export default router;
