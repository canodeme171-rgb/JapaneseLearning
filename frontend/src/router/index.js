import { createRouter, createWebHistory } from "vue-router";
import { authState, isAuthenticated } from "../stores/auth";

import Home from "../pages/Home.vue";
import Login from "../pages/Login.vue";
import Register from "../pages/Register.vue";
import Profile from "../pages/Profile.vue";
import Courses from "../pages/Courses.vue";
import NotFound from "../pages/NotFound.vue";
import AdminDashboard from "../pages/admin/AdminDashboard.vue";
import MyLearning from "../pages/MyLearning.vue";
import MyOrders from "../pages/MyOrders.vue";
import LearningCourse from "../pages/LearningCourse.vue";
import LessonPlayer from "../pages/LessonPlayer.vue";
import StudyPlanner from "../pages/StudyPlanner.vue";
import Certificates from "../pages/Certificates.vue";
import Settings from "../pages/Settings.vue";
import SupportCenter from "../pages/SupportCenter.vue";
import AdminCourses from "../pages/admin/AdminCourses.vue";
import AdminCourseForm from "../pages/admin/AdminCourseForm.vue";
import AdminUsers from "../pages/admin/AdminUsers.vue";
import AdminOrders from "../pages/admin/AdminOrders.vue";

const routes = [
  { path: "/", component: Home },
  { path: "/courses", component: Courses },
  {
    path: "/courses/:id",
    name: "CourseDetail",
    component: () => import("../pages/CourseDetail.vue"),
  },
  { path: "/login", component: Login, meta: { guestOnly: true } },
  { path: "/register", component: Register, meta: { guestOnly: true } },
  {
    path: "/payment/:id",
    name: "Payment",
    component: () => import("@/pages/Payment.vue"),
    meta: { requiresAuth: true, role: "user" },
  },
  {
    path: "/profile",
    component: Profile,
    meta: { requiresAuth: true },
  },
  {
    path: "/my-learning",
    component: MyLearning,
    meta: { requiresAuth: true, role: "user" },
  },
  {
    path: "/my-orders",
    component: MyOrders,
    meta: { requiresAuth: true, role: "user" },
  },
  {
    path: "/planner",
    component: StudyPlanner,
    meta: { requiresAuth: true, role: "user" },
  },
  {
    path: "/certificates",
    component: Certificates,
    meta: { requiresAuth: true, role: "user" },
  },
  {
    path: "/settings",
    component: Settings,
    meta: { requiresAuth: true, role: "user" },
  },
  {
    path: "/support",
    component: SupportCenter,
    meta: { requiresAuth: true, role: "user" },
  },
  {
    path: "/learning/:courseId",
    component: LearningCourse,
    meta: { requiresAuth: true, role: "user" },
  },
  {
    path: "/learning/:courseId/lessons/:lessonId",
    component: LessonPlayer,
    meta: { requiresAuth: true, role: "user" },
  },
  {
    path: "/admin/dashboard",
    component: AdminDashboard,
    meta: { requiresAuth: true, role: "admin" },
  },
  {
    path: "/admin/courses",
    component: AdminCourses,
    meta: { requiresAuth: true, role: "admin" },
  },
  {
    path: "/admin/courses/new",
    component: AdminCourseForm,
    meta: { requiresAuth: true, role: "admin" },
  },
  {
    path: "/admin/courses/:id/edit",
    component: AdminCourseForm,
    meta: { requiresAuth: true, role: "admin" },
  },
  {
    path: "/admin/users",
    component: AdminUsers,
    meta: { requiresAuth: true, role: "admin" },
  },
  {
    path: "/admin/orders",
    component: AdminOrders,
    meta: { requiresAuth: true, role: "admin" },
  },
  { path: "/:pathMatch(.*)*", component: NotFound },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

router.beforeEach((to, from, next) => {
  if (to.meta.requiresAuth && !isAuthenticated.value) {
    alert("Please log in to access this page.");
    return next("/login");
  }

  if (to.meta.guestOnly && isAuthenticated.value) {
    return next(authState.user?.role === "admin" ? "/admin/dashboard" : "/profile");
  }

  if (to.meta.role && authState.user?.role !== to.meta.role) {
    alert("You do not have permission to access this page.");
    return next(authState.user?.role === "admin" ? "/admin/dashboard" : "/profile");
  }

  next();
});

export default router;
