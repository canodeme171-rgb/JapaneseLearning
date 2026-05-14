<template>
  <div class="profile-page">
    <template v-if="isAdmin">
      <section class="profile-hero admin-hero">
        <div class="profile-main-card">
          <div class="profile-top">
            <div class="avatar-block">
              <div class="avatar">
                {{ user?.name?.charAt(0).toUpperCase() }}
              </div>
              <div class="presence-dot"></div>
            </div>

            <div class="user-copy">
              <p class="eyebrow">Admin Overview</p>
              <h1>{{ user?.name }}</h1>
              <p class="email">{{ user?.email }}</p>

              <div class="tag-row">
                <span class="role-tag">Administrator</span>
                <span class="soft-tag">Management access</span>
              </div>
            </div>

            <div class="header-actions">
              <router-link to="/admin/dashboard" class="primary-link">Admin Dashboard</router-link>
              <button class="ghost-btn" @click="logout">Logout</button>
            </div>
          </div>

          <div class="stats-grid">
            <div class="stat-card">
              <span>Access Level</span>
              <strong>Admin</strong>
            </div>
            <div class="stat-card">
              <span>Primary Area</span>
              <strong>Platform Monitoring</strong>
            </div>
            <div class="stat-card">
              <span>Current Mode</span>
              <strong>Management</strong>
            </div>
          </div>
        </div>
      </section>

      <section class="content-grid admin-content-grid">
        <article class="panel admin-panel">
          <div class="panel-head">
            <div>
              <p class="eyebrow">Admin Tools</p>
              <h2>Management shortcuts</h2>
            </div>
          </div>

          <div class="admin-shortcuts">
            <router-link to="/admin/dashboard" class="shortcut-card primary-shortcut">
              <strong>Open Dashboard</strong>
              <p>Review total users, courses, revenue, and recent learner activity.</p>
            </router-link>

            <router-link to="/courses" class="shortcut-card">
              <strong>Browse Course Catalog</strong>
              <p>Check how course cards and catalog content are presented on the learner side.</p>
            </router-link>

            <router-link to="/support" class="shortcut-card">
              <strong>Open Support Center</strong>
              <p>Review FAQs and support content available in the platform demo.</p>
            </router-link>
          </div>
        </article>

        <aside class="side-stack">
          <article class="panel achievement-panel admin-summary-panel">
            <p class="eyebrow">Admin Notes</p>
            <h2>Role summary</h2>
            <ul>
              <li>Admin accounts should focus on monitoring system data and management actions.</li>
              <li>Learning progress, certificates, and study planner are reserved for student accounts.</li>
              <li>This separate layout keeps the profile page aligned with each role.</li>
            </ul>
          </article>
        </aside>
      </section>
    </template>

    <template v-else>
      <section class="profile-hero">
        <div class="profile-main-card">
          <div class="profile-top">
            <div class="avatar-block">
              <div class="avatar">
                {{ user?.name?.charAt(0).toUpperCase() }}
              </div>
              <div class="presence-dot"></div>
            </div>

            <div class="user-copy">
              <p class="eyebrow">Account Overview</p>
              <h1>{{ user?.name }}</h1>
              <p class="email">{{ user?.email }}</p>

              <div class="tag-row">
                <span class="role-tag">Student</span>
                <span class="soft-tag">Active learner</span>
              </div>
            </div>

            <div class="header-actions">
              <router-link to="/my-learning" class="primary-link">My Learning</router-link>
              <button class="ghost-btn" @click="logout">Logout</button>
            </div>
          </div>

          <div class="stats-grid">
            <div class="stat-card">
              <span>Enrolled Courses</span>
              <strong>{{ enrolledCount }}</strong>
            </div>
            <div class="stat-card">
              <span>Courses Completed</span>
              <strong>{{ completedCount }}</strong>
            </div>
            <div class="stat-card">
              <span>Current Focus</span>
              <strong>{{ currentFocus }}</strong>
            </div>
          </div>
        </div>
      </section>

      <section class="content-grid">
        <article class="panel course-panel">
          <div class="panel-head">
            <div>
              <p class="eyebrow">Learning Status</p>
              <h2>Enrolled Courses</h2>
            </div>
            <router-link to="/my-learning" class="text-link">View all</router-link>
          </div>

          <div class="course-list">
            <div v-if="isLoading" class="course-item empty-course-item">
              <div class="course-copy">
                <h3>Loading your courses...</h3>
                <p>Your learning summary is being prepared.</p>
              </div>
            </div>

            <div v-else-if="!learningCourses.length" class="course-item empty-course-item">
              <div class="course-copy">
                <div class="course-meta">
                  <span class="status empty">No enrollments yet</span>
                </div>
                <h3>Your learning hub is empty</h3>
                <p>Purchase a course first, then your active learning progress will appear here.</p>
              </div>
              <router-link to="/courses" class="item-link">
                Browse Courses
              </router-link>
            </div>

            <div
              v-for="(course, index) in learningCourses"
              v-else
              :key="course.id"
              class="course-item"
              :class="index === 0 ? 'featured' : 'compact'"
            >
              <div class="course-copy">
                <div class="course-meta">
                  <span class="status" :class="courseStatusClass(course)">{{ courseStatus(course) }}</span>
                  <span>{{ formatCourseSummary(course) }}</span>
                </div>
                <h3>{{ course.title }}</h3>
                <p>{{ course.subtitle }}</p>
                <div v-if="course.progressPercent < 100" class="progress-bar">
                  <span :style="{ width: `${course.progressPercent}%` }"></span>
                </div>
              </div>
              <router-link :to="courseLink(course)" class="item-link" :class="{ muted: course.progressPercent >= 100 }">
                {{ courseActionLabel(course) }}
              </router-link>
            </div>
          </div>
        </article>

        <aside class="side-stack">
          <article class="panel quick-panel">
            <p class="eyebrow">Quick Actions</p>
            <h2>What would you like to do next?</h2>
            <div class="quick-actions">
              <router-link to="/my-learning" class="quick-link primary">
                Open My Learning
              </router-link>
              <router-link to="/my-orders" class="quick-link secondary">
                My Orders
              </router-link>
              <router-link to="/planner" class="quick-link secondary">
                Study Planner
              </router-link>
              <router-link to="/certificates" class="quick-link secondary">
                Certificates
              </router-link>
              <router-link to="/settings" class="quick-link secondary">
                Settings
              </router-link>
              <router-link to="/support" class="quick-link secondary">
                Support Center
              </router-link>
            </div>
          </article>

          <article class="panel achievement-panel">
            <p class="eyebrow">Highlights</p>
            <h2>Recent progress</h2>
            <ul>
              <li v-for="item in recentHighlights" :key="item">{{ item }}</li>
            </ul>
          </article>
        </aside>
      </section>
    </template>
  </div>
</template>

<script>
import api from "../api/axios";
import { authState, clearAuthSession } from "../stores/auth";

export default {
  data() {
    return {
      authState,
      learningCourses: [],
      isLoading: false,
    };
  },
  computed: {
    user() {
      return this.authState.user;
    },
    isAdmin() {
      return this.user?.role === "admin";
    },
    enrolledCount() {
      return this.learningCourses.length;
    },
    completedCount() {
      return this.learningCourses.filter((course) => course.progressPercent >= 100).length;
    },
    currentFocus() {
      return this.learningCourses[0]?.title || "No active course yet";
    },
    recentHighlights() {
      if (!this.learningCourses.length) {
        return [
          "You have not enrolled in any course yet.",
          "Browse the course catalog to start your first learning path.",
          "Planner and progress will become active after enrollment.",
        ];
      }

      const topCourse = this.learningCourses[0];
      return [
        `${this.enrolledCount} enrolled course(s) available in your learning hub`,
        `${this.completedCount} completed course(s) so far`,
        `Current focus: ${topCourse.title}`,
      ];
    },
  },
  async created() {
    if (!this.isAdmin) {
      await this.loadLearningCourses();
    }
  },
  methods: {
    async loadLearningCourses() {
      try {
        this.isLoading = true;
        const res = await api.get("/users/me/learning");
        this.learningCourses = res.data.courses || [];
      } catch (error) {
        console.error("Error loading profile learning data:", error);
        this.learningCourses = [];
      } finally {
        this.isLoading = false;
      }
    },
    formatCourseSummary(course) {
      return `${course.completedLessons}/${course.totalLessons} lessons done`;
    },
    courseStatus(course) {
      return course.progressPercent >= 100 ? "Completed" : "In Progress";
    },
    courseStatusClass(course) {
      return course.progressPercent >= 100 ? "completed" : "in-progress";
    },
    courseActionLabel(course) {
      return course.progressPercent >= 100 ? "Review" : "Continue";
    },
    courseLink(course) {
      if (!course?.id) {
        return "/my-learning";
      }

      return course.progressPercent >= 100 && !course.nextLessonId
        ? `/learning/${course.id}`
        : `/learning/${course.id}/lessons/${course.nextLessonId || course.currentLessonId}`;
    },
    logout() {
      clearAuthSession();
      this.$router.push("/login");
    },
  },
};
</script>

<style scoped>
.profile-page {
  min-height: 100vh;
  padding: 44px 24px 80px;
  background:
    radial-gradient(circle at top left, rgba(255, 119, 182, 0.16), transparent 26%),
    linear-gradient(180deg, #fff8fb 0%, #fff2f7 100%);
}

.profile-hero,
.content-grid {
  max-width: 1180px;
  margin: 0 auto;
}

.profile-main-card,
.panel {
  background: rgba(255, 255, 255, 0.95);
  border: 1px solid rgba(255, 116, 177, 0.14);
  border-radius: 30px;
  box-shadow: 0 20px 48px rgba(167, 54, 110, 0.08);
}

.profile-main-card {
  padding: 30px;
  margin-bottom: 26px;
}

.profile-top {
  display: grid;
  grid-template-columns: auto 1fr auto;
  gap: 24px;
  align-items: center;
  margin-bottom: 28px;
}

.avatar-block {
  position: relative;
}

.avatar {
  width: 92px;
  height: 92px;
  border-radius: 50%;
  background: linear-gradient(135deg, #ff4da6, #ff99c8);
  color: white;
  font-size: 38px;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 14px 28px rgba(255, 77, 166, 0.28);
}

.presence-dot {
  position: absolute;
  right: 4px;
  bottom: 4px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #30c572;
  border: 3px solid white;
}

.eyebrow {
  margin: 0 0 10px;
  text-transform: uppercase;
  letter-spacing: 0.18em;
  font-size: 12px;
  font-weight: 700;
  color: #cf4d88;
}

.user-copy h1,
.panel h2,
.shortcut-card strong {
  margin: 0;
  color: #4f1d35;
}

.user-copy h1 {
  font-size: clamp(2rem, 3vw, 2.8rem);
}

.email {
  margin: 10px 0 14px;
  color: #7b6471;
  font-size: 16px;
}

.tag-row {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.role-tag,
.soft-tag,
.status {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 34px;
  padding: 0 12px;
  border-radius: 999px;
  font-weight: 700;
  font-size: 13px;
}

.role-tag,
.soft-tag {
  background: #fff0f7;
  color: #a32463;
}

.header-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  justify-content: flex-end;
}

.primary-link,
.ghost-btn,
.quick-link,
.item-link,
.shortcut-card {
  min-height: 46px;
  padding: 0 18px;
  border-radius: 999px;
  text-decoration: none;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.primary-link,
.quick-link.primary,
.item-link {
  background: linear-gradient(135deg, #ff4da6, #ff86c5);
  color: white;
}

.ghost-btn,
.quick-link.secondary,
.item-link.muted {
  border: none;
  background: #fff0f7;
  color: #a32463;
  cursor: pointer;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}

.stat-card {
  background: #fff8fb;
  border: 1px solid #f4dce9;
  border-radius: 22px;
  padding: 18px 20px;
  display: grid;
  gap: 8px;
}

.stat-card span {
  color: #8a6a79;
  font-size: 13px;
}

.stat-card strong {
  color: #7c1b4f;
  font-size: 26px;
}

.content-grid {
  display: grid;
  grid-template-columns: 1.2fr 0.8fr;
  gap: 24px;
}

.admin-content-grid {
  align-items: start;
}

.panel {
  padding: 28px;
}

.panel-head {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  align-items: end;
  margin-bottom: 20px;
}

.text-link {
  color: #a32463;
  font-weight: 700;
  text-decoration: none;
}

.course-list,
.admin-shortcuts {
  display: grid;
  gap: 16px;
}

.course-item {
  border-radius: 24px;
  border: 1px solid #f2dbe6;
  background: #fffafd;
  padding: 20px;
}

.course-item.featured,
.course-item.compact {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 18px;
  align-items: center;
}

.course-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  color: #8b6c7a;
  font-size: 13px;
  margin-bottom: 12px;
}

.course-item h3 {
  margin: 0;
  color: #4f1d35;
  font-size: 28px;
}

.course-item.compact h3 {
  font-size: 24px;
}

.course-item p,
.shortcut-card p {
  margin: 12px 0 16px;
  color: #6f5965;
  line-height: 1.7;
}

.status.in-progress {
  background: #fff0c4;
  color: #8a5d00;
}

.status.completed {
  background: #dff5e7;
  color: #1f7a49;
}

.status.empty {
  background: #f7e8ef;
  color: #90506d;
}

.progress-bar {
  height: 12px;
  background: #f8d9e8;
  border-radius: 999px;
  overflow: hidden;
}

.progress-bar span {
  display: block;
  height: 100%;
  background: linear-gradient(90deg, #ff5fa8, #ff86c5);
}

.side-stack {
  display: grid;
  gap: 24px;
  align-content: start;
}

.quick-actions {
  display: grid;
  gap: 12px;
  margin-top: 18px;
}

.achievement-panel ul,
.admin-summary-panel ul {
  margin: 18px 0 0;
  padding-left: 18px;
  color: #6f5965;
  display: grid;
  gap: 12px;
  line-height: 1.7;
}

.shortcut-card {
  min-height: auto;
  padding: 20px;
  border-radius: 24px;
  border: 1px solid #f2dbe6;
  background: #fffafd;
  display: block;
}

.primary-shortcut {
  background: linear-gradient(135deg, rgba(255, 77, 166, 0.12), rgba(255, 255, 255, 0.95));
}

.empty-course-item {
  align-items: center;
}

@media (max-width: 980px) {
  .profile-top,
  .content-grid,
  .stats-grid,
  .course-item.featured,
  .course-item.compact {
    grid-template-columns: 1fr;
  }

  .header-actions {
    justify-content: flex-start;
  }

  .panel-head {
    align-items: start;
    flex-direction: column;
  }
}
</style>
