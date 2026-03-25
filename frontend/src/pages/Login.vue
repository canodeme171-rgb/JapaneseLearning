<template>
  <div class="login-container">
    <div class="login-card">
      <h2>Đăng nhập</h2>
      <form @submit.prevent="handleLogin">
        <input type="email" v-model="email" placeholder="Email" required />
        <input type="password" v-model="password" placeholder="Mật khẩu" required />
        <button type="submit" class="login-btn">Đăng nhập</button>
      </form>

      <p>Chưa có tài khoản? <router-link to="/register">Đăng ký</router-link></p>
    </div>
  </div>
</template>

<script>
import api from "../api/axios";

export default {
  data() {
    return {
      email: "",
      password: "",
    };
  },
  methods: {
    async handleLogin() {
      try {
        const res = await api.post("/auth/login", {
          email: this.email,
          password: this.password,
        });

        // ✅ Lưu token & thông tin user
        localStorage.setItem("token", res.data.token);
        localStorage.setItem("user", JSON.stringify(res.data.user));

        // 🔔 Gửi tín hiệu để Navbar cập nhật user ngay
        window.dispatchEvent(new Event("storage"));

        alert("Đăng nhập thành công!");

        // ✅ Điều hướng theo vai trò
        if (res.data.user.role === "admin") {
          this.$router.push("/admin/dashboard");
        } else {
          this.$router.push("/");
        }
      } catch (err) {
        alert(err.response?.data?.message || "Đăng nhập thất bại!");
      }
    },
  },
};
</script>

<style scoped>
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 80vh;
  background-color: #f8f9fa;
}

.login-card {
  background: #ffe4ec;
  padding: 40px;
  border-radius: 16px;
  width: 400px;
  text-align: center;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.login-card h2 {
  margin-bottom: 20px;
  color: #333;
}

.login-card form {
  display: flex;
  flex-direction: column;
}

.login-card input {
  margin-bottom: 15px;
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 8px;
  outline: none;
}

.login-btn {
  background-color: #ff4081;
  color: white;
  padding: 10px;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: 0.3s;
}

.login-btn:hover {
  background-color: #e91e63;
}
</style>
