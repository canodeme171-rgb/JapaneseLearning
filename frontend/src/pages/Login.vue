<template>
  <div class="login-container">
    <div class="login-card">
      <h2>Login</h2>
      <form @submit.prevent="handleLogin">
        <input type="email" v-model="email" placeholder="Email" required />
        <input type="password" v-model="password" placeholder="Password" required />
        <button type="submit" class="login-btn" :disabled="loading">
          {{ loading ? "Signing in..." : "Login" }}
        </button>
      </form>

      <p>Don't have an account? <router-link to="/register">Register</router-link></p>
    </div>
  </div>
</template>

<script>
import api from "../api/axios";
import { setAuthSession } from "../stores/auth";

export default {
  data() {
    return {
      email: "",
      password: "",
      loading: false,
    };
  },
  methods: {
    async handleLogin() {
      this.loading = true;

      try {
        const res = await api.post("/auth/login", {
          email: this.email,
          password: this.password,
        });

        setAuthSession({
          token: res.data.token,
          user: res.data.user,
        });

        alert("Login successful!");

        if (res.data.user.role === "admin") {
          this.$router.push("/admin/dashboard");
        } else {
          this.$router.push("/profile");
        }
      } catch (err) {
        alert(err.response?.data?.message || "Login failed!");
      } finally {
        this.loading = false;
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

.login-btn:disabled {
  opacity: 0.7;
  cursor: wait;
}

.login-btn:hover:not(:disabled) {
  background-color: #e91e63;
}
</style>
