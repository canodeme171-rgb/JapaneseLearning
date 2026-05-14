<template>
  <div class="admin-users-page">
    <!-- Header -->
    <div class="admin-hero">
      <div>
        <h1>👥 User Management</h1>
        <p>Manage and monitor all students on the platform</p>
      </div>
      <div class="hero-actions">
        <router-link to="/admin/dashboard" class="secondary-btn">Dashboard</router-link>
        <router-link to="/admin/courses" class="secondary-btn">Courses</router-link>
        <button @click="logout" class="logout-btn">Logout</button>
      </div>
    </div>

    <!-- Stats Grid -->
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-value">{{ totalUsers }}</div>
        <div class="stat-label">Total Students</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">{{ totalEnrolled }}</div>
        <div class="stat-label">Total Enrollments</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">{{ formatCurrency(totalSpent) }}</div>
        <div class="stat-label">Total Revenue</div>
      </div>
    </div>

    <!-- Users Table -->
    <div class="content-grid">
      <div class="user-section">
        <h2>📚 All Students</h2>
        
        <!-- Search & Filter -->
        <div class="search-bar">
          <input
            v-model="searchQuery"
            type="text"
            placeholder="🔍 Search by name or email..."
            class="search-input"
          />
        </div>

        <!-- Users List -->
        <div v-if="filteredUsers.length > 0" class="users-list">
          <div class="user-row header">
            <div class="user-name">Name</div>
            <div class="user-email">Email</div>
            <div class="user-enrolled">Enrolled</div>
            <div class="user-purchases">Purchases</div>
            <div class="user-spent">Total Spent</div>
            <div class="user-joined">Joined</div>
            <div class="user-actions">Actions</div>
          </div>

          <div v-for="user in filteredUsers" :key="user._id" class="user-row">
            <div class="user-name">{{ user.name }}</div>
            <div class="user-email">{{ user.email }}</div>
            <div class="user-enrolled">{{ user.enrolledCoursesCount }} courses</div>
            <div class="user-purchases">{{ user.purchaseCount }} order(s)</div>
            <div class="user-spent">{{ formatCurrency(user.totalSpent) }}</div>
            <div class="user-joined">{{ formatDate(user.joinedAt) }}</div>
            <div class="user-actions">
              <button @click="viewUserDetail(user)" class="btn-primary">
                View
              </button>
            </div>
          </div>
        </div>

        <!-- Empty State -->
        <div v-else class="empty-state">
          <p>❌ No students found</p>
        </div>
      </div>
    </div>

    <!-- User Detail Modal -->
    <div v-if="showDetailModal" class="modal-overlay" @click="closeModal">
      <div class="modal-content" @click.stop>
        <!-- Modal Header -->
        <div class="modal-header">
          <h2>👤 User Details</h2>
          <button @click="closeModal" class="close-btn">✕</button>
        </div>

        <!-- User Info -->
        <div v-if="selectedUser" class="modal-body">
          <!-- Profile Section -->
          <section class="detail-section">
            <h3>Profile Information</h3>
            <div class="info-grid">
              <div class="info-item">
                <span class="label">Name</span>
                <strong>{{ selectedUser.name }}</strong>
              </div>
              <div class="info-item">
                <span class="label">Email</span>
                <strong>{{ selectedUser.email }}</strong>
              </div>
              <div class="info-item">
                <span class="label">Role</span>
                <strong>{{ selectedUser.role }}</strong>
              </div>
              <div class="info-item">
                <span class="label">Joined</span>
                <strong>{{ formatDate(selectedUser.createdAt) }}</strong>
              </div>
            </div>
          </section>

          <!-- Enrolled Courses Section -->
          <section class="detail-section">
            <h3>📚 Enrolled Courses ({{ selectedUser.enrollmentCount }})</h3>
            <div v-if="selectedUser.enrolledCourses?.length > 0" class="courses-list">
              <div v-for="course in selectedUser.enrolledCourses" :key="course._id" class="course-item">
                <img :src="course.image" :alt="course.title" class="course-thumb" />
                <div class="course-info">
                  <strong>{{ course.title }}</strong>
                  <p>{{ course.instructor || 'Unknown instructor' }}</p>
                  <div class="progress-bar">
                    <div class="progress-fill" :style="{ width: getCourseProgress(course) + '%' }"></div>
                  </div>
                  <div class="course-progress-meta">
                    <small>
                      {{ course.completedLessons || 0 }}/{{ course.totalLessons || 0 }} lessons completed
                    </small>
                    <small>{{ getCourseProgress(course) }}% completed</small>
                  </div>
                  <div class="course-progress-meta secondary">
                    <small>Status: {{ formatProgressStatus(course.status) }}</small>
                    <small v-if="course.lastAccessedAt">Last activity: {{ formatDate(course.lastAccessedAt) }}</small>
                    <small v-else>No lesson activity yet</small>
                  </div>
                </div>
                <div class="course-price">{{ formatCurrency(course.price) }}</div>
              </div>
            </div>
            <div v-else class="empty-section">
              <p>No enrolled courses</p>
            </div>
          </section>

          <!-- Purchase History Section -->
          <section class="detail-section">
            <h3>💳 Purchase History ({{ selectedUser.purchaseCount }})</h3>
            <div v-if="selectedUser.purchaseHistory?.length > 0" class="orders-list">
              <div v-for="order in selectedUser.purchaseHistory" :key="order._id" class="order-item">
                <div class="order-info">
                  <strong>{{ order.courseId?.title || order.courseId || "Unknown course" }}</strong>
                  <p>{{ formatDate(order.createdAt) }}</p>
                  <p>Status: {{ order.status || "paid" }}</p>
                </div>
                <div class="order-amount">{{ formatCurrency(order.amount) }}</div>
              </div>
            </div>
            <div v-else class="empty-section">
              <p>No purchase history</p>
            </div>
          </section>

          <!-- Summary Stats -->
          <section class="detail-section summary">
            <div class="stat-item">
              <span>Total Spent</span>
              <strong class="value">{{ formatCurrency(selectedUser.totalSpent) }}</strong>
            </div>
            <div class="stat-item">
              <span>Courses Enrolled</span>
              <strong class="value">{{ selectedUser.enrollmentCount }}</strong>
            </div>
            <div class="stat-item">
              <span>Total Purchases</span>
              <strong class="value">{{ selectedUser.purchaseCount }}</strong>
            </div>
          </section>
        </div>

        <!-- Modal Footer -->
        <div class="modal-footer">
          <button @click="closeModal" class="btn-secondary">Close</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import api from "../../api/axios.js";
import { authState, clearAuthSession } from "../../stores/auth.js";

export default {
  name: "AdminUsers",
  data() {
    return {
      users: [],
      searchQuery: "",
      loading: false,
      showDetailModal: false,
      selectedUser: null,
    };
  },
  computed: {
    user() {
      return authState.user;
    },
    totalUsers() {
      return this.users.length;
    },
    totalEnrolled() {
      return this.users.reduce((sum, user) => sum + user.enrolledCoursesCount, 0);
    },
    totalSpent() {
      return this.users.reduce((sum, user) => sum + user.totalSpent, 0);
    },
    filteredUsers() {
      return this.users.filter((user) => {
        const query = this.searchQuery.toLowerCase();
        return (
          user.name.toLowerCase().includes(query) ||
          user.email.toLowerCase().includes(query)
        );
      });
    },
  },
  mounted() {
    this.loadUsers();
  },
  methods: {
    async loadUsers() {
      try {
        this.loading = true;
        const res = await api.get("/admin/users/stats");
        this.users = res.data.users || [];
      } catch (error) {
        console.error("Error loading users:", error);
        alert("Failed to load users");
      } finally {
        this.loading = false;
      }
    },
    async viewUserDetail(user) {
      try {
        const res = await api.get(`/admin/users/${user._id}`);
        this.selectedUser = res.data.data;
        this.showDetailModal = true;
      } catch (error) {
        console.error("Error loading user detail:", error);
        alert("Failed to load user details");
      }
    },
    closeModal() {
      this.showDetailModal = false;
      this.selectedUser = null;
    },
    getCourseProgress(course) {
      if (typeof course.progressPercent === "number") {
        return Math.min(100, Math.max(0, course.progressPercent));
      }

      const completedLessons = Number(course.completedLessons) || 0;
      const totalLessons = Number(course.totalLessons) || 0;
      return totalLessons ? Math.round((completedLessons / totalLessons) * 100) : 0;
    },
    formatProgressStatus(status) {
      if (status === "completed") return "Completed";
      if (status === "in_progress") return "In Progress";
      return "Not Started";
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
    logout() {
      clearAuthSession();
      this.$router.push("/login");
    },
  },
};
</script>

<style scoped>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

.admin-users-page {
  background: linear-gradient(135deg, #f5f0fa 0%, #fef5f9 100%);
  min-height: 100vh;
  padding: 24px;
}

/* Header */
.admin-hero {
  max-width: 1180px;
  margin: 0 auto 24px;
  display: flex;
  justify-content: space-between;
  align-items: start;
  padding: 32px;
  background: linear-gradient(135deg, #ff4da6 0%, #ff86c5 100%);
  border-radius: 16px;
  color: white;
  box-shadow: 0 8px 32px rgba(255, 77, 166, 0.2);
}

.admin-hero h1 {
  font-size: 32px;
  font-weight: 700;
  margin-bottom: 8px;
}

.admin-hero p {
  font-size: 16px;
  opacity: 0.9;
}

.hero-actions {
  display: flex;
  gap: 12px;
}

.secondary-btn {
  padding: 10px 16px;
  background: rgba(255, 255, 255, 0.2);
  color: white;
  border: 2px solid white;
  border-radius: 8px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 600;
  text-decoration: none;
  transition: all 0.3s ease;
  display: inline-block;
}

.secondary-btn:hover {
  background: white;
  color: #ff4da6;
  transform: translateY(-2px);
}

.logout-btn {
  padding: 10px 16px;
  background: rgba(255, 255, 255, 0.2);
  color: white;
  border: 2px solid white;
  border-radius: 8px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 600;
  transition: all 0.3s ease;
}

.logout-btn:hover {
  background: white;
  color: #ff4da6;
  transform: translateY(-2px);
}

/* Stats Grid */
.stats-grid {
  max-width: 1180px;
  margin: 0 auto 28px;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
}

.stat-card {
  background: white;
  padding: 24px;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  text-align: center;
}

.stat-value {
  font-size: 32px;
  font-weight: 700;
  color: #ff4da6;
  margin-bottom: 8px;
}

.stat-label {
  font-size: 14px;
  color: #8d6d7d;
}

/* Content Grid */
.content-grid {
  max-width: 1180px;
  margin: 0 auto;
}

.user-section {
  background: white;
  border-radius: 16px;
  padding: 32px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}

.user-section h2 {
  font-size: 24px;
  color: #4f1d35;
  margin-bottom: 24px;
}

/* Search Bar */
.search-bar {
  margin-bottom: 24px;
}

.search-input {
  width: 100%;
  padding: 12px 16px;
  border: 2px solid #f0f0f0;
  border-radius: 8px;
  font-size: 14px;
  transition: all 0.3s ease;
}

.search-input:focus {
  outline: none;
  border-color: #ff4da6;
  box-shadow: 0 0 0 3px rgba(255, 77, 166, 0.1);
}

/* Users List */
.users-list {
  border: 1px solid #f0f0f0;
  border-radius: 12px;
  overflow: hidden;
}

.user-row {
  display: grid;
  grid-template-columns: 180px 200px 120px 120px 140px 140px 100px;
  gap: 16px;
  padding: 16px;
  align-items: center;
  border-bottom: 1px solid #f5f5f5;
  font-size: 14px;
}

.user-row:last-child {
  border-bottom: none;
}

.user-row.header {
  background: #fef5f9;
  font-weight: 600;
  color: #6f5965;
  padding: 16px;
  border-bottom: 2px solid #ff4da6;
}

.user-name {
  font-weight: 600;
  color: #4f1d35;
}

.user-email {
  color: #8d6d7d;
  word-break: break-word;
}

.user-enrolled,
.user-purchases,
.user-spent,
.user-joined {
  color: #6f5965;
}

.user-actions {
  display: flex;
  gap: 8px;
}

.btn-primary {
  padding: 6px 12px;
  background: #ff4da6;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 12px;
  font-weight: 600;
  transition: all 0.3s ease;
}

.btn-primary:hover {
  background: #ff2d8f;
  transform: translateY(-2px);
}

/* Empty State */
.empty-state {
  padding: 48px;
  text-align: center;
  color: #8d6d7d;
  background: #fef5f9;
  border-radius: 12px;
  font-size: 16px;
}

/* Modal Styles */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
}

.modal-content {
  background: white;
  border-radius: 16px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  max-width: 800px;
  width: 100%;
  max-height: 90vh;
  overflow-y: auto;
  animation: slideIn 0.3s ease;
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateY(-20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24px;
  border-bottom: 2px solid #f5f5f5;
  background: linear-gradient(135deg, #ff4da6 0%, #ff86c5 100%);
  color: white;
  border-radius: 16px 16px 0 0;
}

.modal-header h2 {
  font-size: 24px;
  margin: 0;
}

.close-btn {
  background: rgba(255, 255, 255, 0.2);
  color: white;
  border: none;
  font-size: 24px;
  cursor: pointer;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
}

.close-btn:hover {
  background: rgba(255, 255, 255, 0.3);
}

.modal-body {
  padding: 24px;
}

.detail-section {
  margin-bottom: 28px;
  padding-bottom: 28px;
  border-bottom: 1px solid #f0f0f0;
}

.detail-section:last-of-type {
  border-bottom: none;
}

.detail-section h3 {
  font-size: 18px;
  color: #4f1d35;
  margin-bottom: 16px;
  font-weight: 600;
}

/* Info Grid */
.info-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.info-item .label {
  font-size: 12px;
  color: #8d6d7d;
  font-weight: 600;
  text-transform: uppercase;
}

.info-item strong {
  font-size: 16px;
  color: #4f1d35;
}

/* Courses List */
.courses-list {
  display: grid;
  gap: 12px;
}

.course-item {
  display: flex;
  gap: 12px;
  padding: 12px;
  background: #fef5f9;
  border-radius: 8px;
  align-items: flex-start;
}

.course-thumb {
  width: 60px;
  height: 60px;
  border-radius: 6px;
  object-fit: cover;
  flex-shrink: 0;
}

.course-info {
  flex: 1;
}

.course-info strong {
  display: block;
  color: #4f1d35;
  margin-bottom: 2px;
}

.course-info p {
  font-size: 12px;
  color: #8d6d7d;
  margin: 0 0 6px 0;
}

.progress-bar {
  width: 100%;
  height: 6px;
  background: #e0e0e0;
  border-radius: 3px;
  overflow: hidden;
  margin-bottom: 4px;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #ff4da6, #ff86c5);
  transition: width 0.3s ease;
}

.course-info small {
  font-size: 11px;
  color: #8d6d7d;
}

.course-progress-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  justify-content: space-between;
}

.course-progress-meta.secondary {
  margin-top: 4px;
}

.course-progress-meta.secondary small {
  color: #a27b8e;
}

.course-price {
  font-weight: 600;
  color: #ff4da6;
  white-space: nowrap;
}

/* Orders List */
.orders-list {
  display: grid;
  gap: 8px;
}

.order-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  background: #f5f5f5;
  border-radius: 8px;
  border-left: 4px solid #ff4da6;
}

.order-info strong {
  display: block;
  color: #4f1d35;
  font-size: 14px;
}

.order-info p {
  font-size: 12px;
  color: #8d6d7d;
  margin: 2px 0 0 0;
}

.order-amount {
  font-weight: 700;
  color: #ff4da6;
  font-size: 16px;
}

/* Summary Stats */
.detail-section.summary {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  padding-bottom: 0;
  border-bottom: none;
}

.stat-item {
  text-align: center;
  padding: 16px;
  background: #fef5f9;
  border-radius: 8px;
}

.stat-item span {
  display: block;
  font-size: 12px;
  color: #8d6d7d;
  margin-bottom: 8px;
}

.stat-item .value {
  font-size: 22px;
  color: #ff4da6;
}

/* Empty Section */
.empty-section {
  padding: 24px;
  text-align: center;
  background: #fef5f9;
  border-radius: 8px;
  color: #8d6d7d;
  font-size: 14px;
}

.modal-footer {
  padding: 20px 24px;
  border-top: 1px solid #f0f0f0;
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

.btn-secondary {
  padding: 10px 24px;
  background: #f0f0f0;
  color: #4f1d35;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  transition: all 0.3s ease;
}

.btn-secondary:hover {
  background: #e0e0e0;
}

/* Responsive */
@media (max-width: 980px) {
  .admin-hero {
    flex-direction: column;
    gap: 16px;
  }

  .stats-grid {
    grid-template-columns: 1fr;
  }

  .user-row {
    grid-template-columns: 1fr;
    gap: 8px;
  }

  .user-row.header {
    display: none;
  }

  .user-row > div::before {
    content: attr(data-label);
    font-weight: 600;
    color: #ff4da6;
    display: block;
    margin-bottom: 4px;
  }

  .modal-content {
    max-width: 95%;
    max-height: 95vh;
  }

  .info-grid {
    grid-template-columns: 1fr;
  }

  .detail-section.summary {
    grid-template-columns: 1fr;
  }
}
</style>
