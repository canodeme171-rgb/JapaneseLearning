<template>
  <div class="admin-container">
    <div class="admin-header">
      <h2>🌸 Bảng điều khiển quản trị</h2>
      <p>Xin chào, {{ user?.name }} ({{ user?.email }})</p>
      <button class="logout-btn" @click="logout">Đăng xuất</button>
    </div>

    <div class="dashboard-content">
      <div class="card">
        <h3>👩‍🎓 Số lượng học viên</h3>
        <p>{{ stats.users }} người</p>
      </div>

      <div class="card">
        <h3>📚 Số lượng khóa học</h3>
        <p>{{ stats.courses }} khóa</p>
      </div>
    </div>
  </div>
</template>

<script>
import api from "../../api/axios";

export default {
  data() {
    return {
      user: JSON.parse(localStorage.getItem("user")),
      stats: {
        users: 0,
        courses: 0,
      },
    };
  },
  async mounted() {
    try {
      const token = localStorage.getItem("token");
      const res = await api.get("/admin/stats", {
        headers: { Authorization: `Bearer ${token}` },
      });
      this.stats = res.data;
    } catch (error) {
      console.error("Lỗi khi lấy dữ liệu:", error);
    }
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
.admin-container {
  min-height: 80vh;
  background-color: #fff0f6;
  padding: 40px;
}

.admin-header {
  text-align: center;
  margin-bottom: 30px;
}

.logout-btn {
  background-color: #ff4081;
  color: white;
  padding: 10px 20px;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: 0.3s;
}

.logout-btn:hover {
  background-color: #e91e63;
}

.dashboard-content {
  display: flex;
  justify-content: center;
  gap: 20px;
  flex-wrap: wrap;
}

.card {
  background: white;
  padding: 20px;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  width: 250px;
  text-align: center;
}

.card h3 {
  color: #e91e63;
  margin-bottom: 10px;
}
</style>

