<template>
  <div class="admin-page">
    <section class="admin-hero">
      <div class="hero-copy">
        <p class="eyebrow">Admin Dashboard</p>
        <h1>Monitor platform activity from one place</h1>
        <p>
          Track overall growth, review the latest users, and keep an eye on course
          and revenue activity with a cleaner admin overview.
        </p>

        <div class="hero-actions">
          <router-link to="/admin/courses" class="secondary-btn">Manage Courses</router-link>
          <router-link to="/admin/users" class="secondary-btn">Manage Users</router-link>
          <router-link to="/admin/orders" class="secondary-btn">Manage Orders</router-link>
          <router-link to="/courses" class="secondary-btn">View Catalog</router-link>
          <button class="primary-btn" @click="logout">Logout</button>
        </div>
      </div>

      <div class="admin-profile-card">
        <span class="profile-label">Signed in as</span>
        <strong>{{ user?.name || 'Admin' }}</strong>
        <p>{{ user?.email }}</p>
        <span class="role-pill">{{ user?.role === 'admin' ? 'Administrator' : 'User' }}</span>
      </div>
    </section>

    <section v-if="isLoading" class="loading-panel">
      <h2>Loading admin insights...</h2>
    </section>

    <section v-else class="dashboard-grid">
      <div class="stats-grid">
        <article class="stat-card accent-users">
          <span>Total Students</span>
          <strong>{{ stats.totalUsers }}</strong>
          <small>Registered users in the system</small>
        </article>

        <article class="stat-card accent-courses">
          <span>Total Courses</span>
          <strong>{{ stats.totalCourses }}</strong>
          <small>Courses currently listed in catalog</small>
        </article>

        <article class="stat-card accent-revenue">
          <span>Total Revenue</span>
          <strong>{{ formatCurrency(stats.totalRevenue) }}</strong>
          <small>Based on recorded order data</small>
        </article>

        <article class="stat-card accent-orders">
          <span>Paid Orders</span>
          <strong>{{ stats.paidOrders }}</strong>
          <small>{{ stats.pendingOrders }} pending order(s)</small>
        </article>
      </div>

      <section class="insight-grid">
        <article class="panel insight-panel wide-panel">
          <div class="panel-head">
            <div>
              <p class="eyebrow">Revenue Ranking</p>
              <h2>Courses earning the most</h2>
            </div>
            <span class="soft-label">{{ stats.topRevenueCourses?.length || 0 }} course(s)</span>
          </div>

          <div v-if="stats.topRevenueCourses?.length" class="ranking-list">
            <div v-for="(course, index) in stats.topRevenueCourses" :key="course.courseId" class="ranking-row">
              <span class="rank-number">#{{ index + 1 }}</span>
              <div>
                <strong>{{ course.title || "Untitled course" }}</strong>
                <p>{{ course.enrollments }} paid order(s) · {{ course.instructor || "No instructor" }}</p>
              </div>
              <strong class="money">{{ formatCurrency(course.revenue) }}</strong>
            </div>
          </div>

          <div v-else class="empty-panel">
            <p>No paid course revenue yet.</p>
          </div>
        </article>

        <article class="panel insight-panel">
          <div class="panel-head">
            <div>
              <p class="eyebrow">Study Load</p>
              <h2>Lessons with most real study time</h2>
            </div>
          </div>

          <div v-if="stats.longestLessons?.length" class="compact-list">
            <div v-for="lesson in stats.longestLessons" :key="`${lesson.courseId}-${lesson.lessonId}`" class="compact-row">
              <div>
                <strong>{{ lesson.lessonTitle }}</strong>
                <p>{{ lesson.courseTitle }} · {{ lesson.learnerCount }} learner(s) · {{ lesson.sessionCount }} session(s)</p>
              </div>
              <span>{{ formatStudyTime(lesson.totalStudySeconds) }}</span>
            </div>
          </div>

          <div v-else class="empty-panel">
            <p>No real lesson study time has been recorded yet.</p>
          </div>
        </article>

        <article class="panel insight-panel">
          <div class="panel-head">
            <div>
              <p class="eyebrow">Course Time</p>
              <h2>Most studied courses</h2>
            </div>
          </div>

          <div v-if="stats.longestCourseStudyTime?.length" class="compact-list">
            <div v-for="course in stats.longestCourseStudyTime" :key="course.courseId" class="compact-row">
              <div>
                <strong>{{ course.title }}</strong>
                <p>{{ course.studiedLessonCount }} studied lesson(s) · {{ course.learnerCount }} learner(s)</p>
              </div>
              <span>{{ formatStudyTime(course.totalStudySeconds) }}</span>
            </div>
          </div>

          <div v-else class="empty-panel">
            <p>No real course study time has been recorded yet.</p>
          </div>
        </article>
      </section>

      <section class="content-grid">
        <article class="panel recent-users-panel">
          <div class="panel-head">
            <div>
              <p class="eyebrow">Recent Activity</p>
              <h2>Newest users</h2>
            </div>
            <span class="soft-label">{{ stats.recentUsers?.length || 0 }} records</span>
          </div>

          <div v-if="stats.recentUsers?.length" class="user-list">
            <div v-for="person in stats.recentUsers" :key="person._id" class="user-row">
              <div class="avatar-circle">
                {{ person.name?.charAt(0)?.toUpperCase() || 'U' }}
              </div>

              <div class="user-copy">
                <strong>{{ person.name }}</strong>
                <p>{{ person.email }}</p>
              </div>

              <div class="user-meta">
                <span class="role-pill small" :class="{ admin: person.role === 'admin' }">
                  {{ person.role }}
                </span>
                <small>{{ formatDate(person.createdAt) }}</small>
              </div>
            </div>
          </div>

          <div v-else class="empty-panel">
            <p>No recent user data available yet.</p>
          </div>
        </article>

        <aside class="side-stack">
          <article class="panel quick-panel">
            <p class="eyebrow">Quick Actions</p>
            <h2>Admin shortcuts</h2>
            <div class="quick-links">
              <router-link to="/admin/courses" class="secondary-btn full-width">Manage Courses</router-link>
              <router-link to="/admin/users" class="secondary-btn full-width">Manage Users</router-link>
              <router-link to="/admin/orders" class="secondary-btn full-width">Manage Orders</router-link>
              <router-link to="/admin/courses/new" class="secondary-btn full-width">Add Course</router-link>
              <router-link to="/courses" class="secondary-btn full-width">Browse Courses</router-link>
              <router-link to="/profile" class="secondary-btn full-width">Open Profile</router-link>
            </div>
          </article>

          <article class="panel summary-panel">
            <p class="eyebrow">Overview</p>
            <h2>Platform snapshot</h2>
            <ul>
              <li>{{ stats.totalUsers }} learner account(s) registered</li>
              <li>{{ stats.totalCourses }} active course entries</li>
              <li>{{ stats.recentUsers?.length || 0 }} recent learner record(s) shown below</li>
              <li>Revenue is currently {{ formatCurrency(stats.totalRevenue) }}</li>
            </ul>
          </article>

          <article v-if="errorMessage" class="panel error-panel">
            <p class="eyebrow">Status</p>
            <h2>Dashboard warning</h2>
            <p>{{ errorMessage }}</p>
          </article>
        </aside>
      </section>
    </section>
  </div>
</template>

<script>
import api from "../../api/axios";
import { authState, clearAuthSession } from "../../stores/auth";

export default {
  name: "AdminDashboard",
  data() {
    return {
      authState,
      isLoading: true,
      errorMessage: "",
      stats: {
        totalUsers: 0,
        totalCourses: 0,
        totalRevenue: 0,
        totalOrders: 0,
        pendingOrders: 0,
        paidOrders: 0,
        recentUsers: [],
        topRevenueCourses: [],
        longestLessons: [],
        longestCourseStudyTime: [],
      },
    };
  },
  computed: {
    user() {
      return this.authState.user;
    },
  },
  async mounted() {
    try {
      const res = await api.get("/admin/stats");
      this.stats = {
        totalUsers: res.data?.stats?.totalUsers || 0,
        totalCourses: res.data?.stats?.totalCourses || 0,
        totalRevenue: res.data?.stats?.totalRevenue || 0,
        totalOrders: res.data?.stats?.totalOrders || 0,
        pendingOrders: res.data?.stats?.pendingOrders || 0,
        paidOrders: res.data?.stats?.paidOrders || 0,
        recentUsers: res.data?.stats?.recentUsers || [],
        topRevenueCourses: res.data?.stats?.topRevenueCourses || [],
        longestLessons: res.data?.stats?.longestLessons || [],
        longestCourseStudyTime: res.data?.stats?.longestCourseStudyTime || [],
      };
    } catch (error) {
      console.error("Error loading dashboard data:", error);
      this.errorMessage =
        error?.response?.data?.message ||
        "Unable to load all admin insights right now.";
    } finally {
      this.isLoading = false;
    }
  },
  methods: {
    logout() {
      clearAuthSession();
      this.$router.push("/login");
    },
    formatCurrency(value) {
      return new Intl.NumberFormat("vi-VN", {
        style: "currency",
        currency: "VND",
      }).format(value || 0);
    },
    formatDate(value) {
      if (!value) return "Unknown";

      return new Intl.DateTimeFormat("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }).format(new Date(value));
    },
    formatStudyTime(value) {
      const seconds = Number(value) || 0;
      const minutes = Math.floor(seconds / 60);

      if (minutes >= 60) {
        const hours = Math.floor(minutes / 60);
        const remaining = minutes % 60;
        return remaining ? `${hours}h ${remaining}m` : `${hours}h`;
      }

      if (minutes >= 1) {
        return `${minutes}m`;
      }

      return `${seconds}s`;
    },
  },
};
</script>

<style scoped>
.admin-page {
  min-height: 100vh;
  padding: 44px 24px 80px;
  background:
    radial-gradient(circle at top left, rgba(255, 119, 182, 0.16), transparent 26%),
    linear-gradient(180deg, #fff8fb 0%, #fff2f7 100%);
}

.admin-hero,
.dashboard-grid,
.loading-panel {
  max-width: 1180px;
  margin: 0 auto;
}

.admin-hero {
  display: grid;
  grid-template-columns: 1.15fr 0.85fr;
  gap: 24px;
  margin-bottom: 28px;
}

.hero-copy,
.admin-profile-card,
.stat-card,
.panel,
.loading-panel {
  background: rgba(255, 255, 255, 0.95);
  border: 1px solid rgba(255, 116, 177, 0.14);
  border-radius: 28px;
  box-shadow: 0 18px 44px rgba(167, 54, 110, 0.08);
}

.hero-copy,
.admin-profile-card,
.panel {
  padding: 28px;
}

.eyebrow {
  margin: 0 0 12px;
  text-transform: uppercase;
  letter-spacing: 0.18em;
  font-size: 12px;
  font-weight: 700;
  color: #cf4d88;
}

.hero-copy h1,
.panel h2,
.admin-profile-card strong,
.stat-card strong {
  margin: 0;
  color: #4f1d35;
}

.hero-copy h1 {
  font-size: clamp(2rem, 4vw, 3.3rem);
  line-height: 1.04;
}

.hero-copy p,
.admin-profile-card p,
.stat-card small,
.user-copy p,
.summary-panel li,
.error-panel p {
  color: #6f5965;
  line-height: 1.7;
}

.hero-copy p {
  margin: 16px 0 0;
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 22px;
}

.primary-btn,
.secondary-btn {
  min-height: 46px;
  padding: 0 18px;
  box-sizing: border-box;
  border-radius: 999px;
  border: none;
  text-decoration: none;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.primary-btn {
  color: white;
  background: linear-gradient(135deg, #ff4da6, #ff86c5);
}

.secondary-btn {
  color: #a32463;
  background: #fff0f7;
}

.full-width {
  width: 100%;
}

.admin-profile-card {
  display: grid;
  align-content: center;
  gap: 10px;
}

.profile-label,
.soft-label {
  color: #8d6d7d;
  font-size: 13px;
}

.role-pill {
  width: fit-content;
  min-height: 34px;
  padding: 0 12px;
  border-radius: 999px;
  background: #fff0f7;
  color: #a32463;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.role-pill.small {
  min-height: 30px;
  font-size: 12px;
}

.role-pill.small.admin {
  background: #ffe6ef;
  color: #8e1f56;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 18px;
  margin-bottom: 24px;
}

.insight-grid {
  display: grid;
  grid-template-columns: 1.2fr 0.9fr 0.9fr;
  gap: 18px;
  margin-bottom: 24px;
}

.stat-card {
  padding: 24px;
  display: grid;
  gap: 8px;
}

.stat-card span {
  color: #8d6d7d;
  font-size: 13px;
}

.stat-card strong {
  font-size: 34px;
}

.accent-users {
  background: linear-gradient(135deg, rgba(255, 214, 232, 0.55), rgba(255, 255, 255, 0.95));
}

.accent-courses {
  background: linear-gradient(135deg, rgba(255, 240, 247, 0.9), rgba(255, 255, 255, 0.95));
}

.accent-revenue {
  background: linear-gradient(135deg, rgba(255, 227, 243, 0.65), rgba(255, 255, 255, 0.95));
}

.accent-orders {
  background: linear-gradient(135deg, rgba(255, 244, 232, 0.85), rgba(255, 255, 255, 0.95));
}

.content-grid {
  display: grid;
  grid-template-columns: 1.15fr 0.85fr;
  gap: 24px;
}

.panel-head {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  align-items: end;
  margin-bottom: 18px;
}

.user-list,
.side-stack,
.quick-links,
.ranking-list,
.compact-list {
  display: grid;
  gap: 14px;
}

.quick-links > * {
  width: 100%;
}

.user-row {
  display: grid;
  grid-template-columns: auto 1fr auto;
  gap: 16px;
  align-items: center;
  padding: 16px;
  border-radius: 20px;
  background: #fffafd;
  border: 1px solid #f2dbe6;
}

.ranking-row,
.compact-row {
  display: grid;
  gap: 14px;
  align-items: center;
  padding: 15px;
  border-radius: 18px;
  background: #fffafd;
  border: 1px solid #f2dbe6;
}

.ranking-row {
  grid-template-columns: auto 1fr auto;
}

.compact-row {
  grid-template-columns: 1fr auto;
}

.ranking-row p,
.compact-row p {
  margin: 4px 0 0;
  color: #806674;
  line-height: 1.5;
}

.rank-number {
  width: 42px;
  height: 42px;
  border-radius: 14px;
  background: #ffe8f3;
  color: #a32463;
  font-weight: 800;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.money,
.compact-row span {
  color: #4f1d35;
  white-space: nowrap;
}

.avatar-circle {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: linear-gradient(135deg, #ff4da6, #ff99c8);
  color: white;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
}

.user-copy strong {
  color: #4f1d35;
}

.user-copy p {
  margin: 4px 0 0;
}

.user-meta {
  display: grid;
  gap: 8px;
  justify-items: end;
}

.summary-panel ul {
  margin: 14px 0 0;
  padding-left: 18px;
  display: grid;
  gap: 12px;
}

.empty-panel {
  padding: 18px;
  border-radius: 20px;
  background: #fffafd;
  border: 1px solid #f2dbe6;
}

.loading-panel {
  min-height: 260px;
  display: grid;
  place-items: center;
  text-align: center;
}

.error-panel {
  background: #fff7fb;
}

@media (max-width: 980px) {
  .admin-hero,
  .stats-grid,
  .insight-grid,
  .content-grid,
  .user-row,
  .ranking-row,
  .compact-row {
    grid-template-columns: 1fr;
  }

  .panel-head {
    flex-direction: column;
    align-items: start;
  }

  .user-meta {
    justify-items: start;
  }
}
</style>
