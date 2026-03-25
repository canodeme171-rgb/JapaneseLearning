\<template>
  <div class="profile-page">

    <!-- ===== Thông tin người dùng ===== -->
    <div class="profile-card">
      <div class="profile-header">
        <div class="avatar">
          {{ user?.name?.charAt(0).toUpperCase() }}
        </div>

        <div class="user-info">
          <h2>{{ user?.name }}</h2>
          <p>{{ user?.email }}</p>
          <span class="role">
            {{ user?.role === 'admin' ? 'Quản trị viên' : 'Học viên' }}
          </span>
        </div>
      </div>

      <button class="logout-btn" @click="logout">Đăng xuất</button>
    </div>

    <!-- ===== Khóa học đã đăng ký ===== -->
    <div class="courses-card">
      <h3>📚 Khóa học đã đăng ký</h3>

      <!-- MOCK UI – backend làm sau -->
      <div class="course-list">
        <div class="course-item">
          <h4>Tiếng Nhật giao tiếp</h4>
          <p>Thực hành hội thoại tự nhiên</p>
          <span class="status">Đang học</span>
        </div>

        <div class="course-item">
          <h4>Luyện thi JLPT N3</h4>
          <p>Chiến lược làm bài & từ vựng nâng cao</p>
          <span class="status completed">Hoàn thành</span>
        </div>
      </div>

      <!-- Nếu sau này chưa có khóa -->
      <!--
      <p class="empty">Bạn chưa đăng ký khóa học nào</p>
      -->
    </div>

  </div>
</template>

<script>
export default {
  data() {
    return {
      user: JSON.parse(localStorage.getItem("user")) || null,
    };
  },
  methods: {
    logout() {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      this.$router.push("/login");
    },
  },
};
</script>

<style scoped>
/* ===== Layout tổng ===== */
.profile-page {
  min-height: 80vh;
  background: #f9fafb;
  padding: 50px 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 30px;
}

/* ===== Card chung ===== */
.profile-card,
.courses-card {
  background: white;
  width: 100%;
  max-width: 700px;
  border-radius: 18px;
  padding: 30px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.08);
}

/* ===== Header user ===== */
.profile-header {
  display: flex;
  align-items: center;
  gap: 20px;
  margin-bottom: 25px;
}

.avatar {
  width: 70px;
  height: 70px;
  border-radius: 50%;
  background: linear-gradient(135deg, #ff4da6, #ff99c8);
  color: white;
  font-size: 28px;
  font-weight: bold;
  display: flex;
  align-items: center;
  justify-content: center;
}

.user-info h2 {
  margin: 0;
  color: #333;
}

.user-info p {
  margin: 4px 0;
  color: #666;
}

.role {
  display: inline-block;
  margin-top: 6px;
  padding: 4px 10px;
  border-radius: 20px;
  background: #ffe4ef;
  color: #e91e63;
  font-size: 13px;
  font-weight: bold;
}

/* ===== Logout ===== */
.logout-btn {
  background: #ff4da6;
  color: white;
  padding: 10px 22px;
  border: none;
  border-radius: 10px;
  cursor: pointer;
  font-weight: bold;
  transition: 0.3s;
}

.logout-btn:hover {
  background: #e04391;
}

/* ===== Courses section ===== */
.courses-card h3 {
  margin-bottom: 20px;
  color: #333;
}

.course-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.course-item {
  border: 1px solid #f0f0f0;
  border-radius: 12px;
  padding: 15px 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.course-item h4 {
  margin: 0;
  color: #444;
}

.course-item p {
  margin: 4px 0 0;
  color: #777;
  font-size: 14px;
}

/* ===== Status ===== */
.status {
  background: #fff3cd;
  color: #856404;
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 13px;
  font-weight: bold;
}

.status.completed {
  background: #d4edda;
  color: #155724;
}

/* ===== Empty ===== */
.empty {
  text-align: center;
  color: #888;
  padding: 30px 0;
}
</style>
