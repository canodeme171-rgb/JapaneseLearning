<template>
  <div class="register-container">
    <div class="register-card">
      <h2>Đăng ký tài khoản</h2>
      <form @submit.prevent="handleRegister">
        <input type="text" v-model="name" placeholder="Họ và tên" required />
        <input type="email" v-model="email" placeholder="Email" required />
        <input type="password" v-model="password" placeholder="Mật khẩu" required />

        <button type="submit" class="register-btn">Đăng ký</button>
      </form>

      <p>Đã có tài khoản? <router-link to="/login">Đăng nhập</router-link></p>
    </div>
  </div>
</template>

<script>
import api from "../api/axios";

export default {
  data() {
    return {
      name: "",
      email: "",
      password: "",
    };
  },
  methods: {
    async handleRegister() {
      try {
        const res = await api.post("/auth/register", {
          name: this.name,
          email: this.email,
          password: this.password,
        });

        alert(res.data.message);
        this.$router.push("/login");
      } catch (err) {
        alert(err.response?.data?.message || "Lỗi khi đăng ký!");
      }
    },
  },
};
</script>

<style scoped>
.register-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 80vh;
  background-color: #f8f9fa;
}

.register-card {
  background: #ffe4ec;
  padding: 40px;
  border-radius: 16px;
  width: 400px;
  text-align: center;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.register-card h2 {
  margin-bottom: 20px;
  color: #333;
}

.register-card form {
  display: flex;
  flex-direction: column;
}

.register-card input {
  margin-bottom: 15px;
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 8px;
  outline: none;
}

.register-btn {
  background-color: #ff4081;
  color: white;
  padding: 10px;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: 0.3s;
}

.register-btn:hover {
  background-color: #e91e63;
}
</style>
