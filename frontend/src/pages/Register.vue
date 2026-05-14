<template>
  <div class="register-container">
    <div class="register-card">
      <h2>Create an Account</h2>
      <form @submit.prevent="handleRegister">
        <input type="text" v-model="name" placeholder="Full name" required />
        <input type="email" v-model="email" placeholder="Email" required />
        <input type="password" v-model="password" placeholder="Password" required />

        <button type="submit" class="register-btn" :disabled="loading">
          {{ loading ? "Creating account..." : "Register" }}
        </button>
      </form>

      <p>Already have an account? <router-link to="/login">Login</router-link></p>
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
      loading: false,
    };
  },
  methods: {
    async handleRegister() {
      this.loading = true;

      try {
        const res = await api.post("/auth/register", {
          name: this.name,
          email: this.email,
          password: this.password,
        });

        alert(res.data.message);
        this.$router.push("/login");
      } catch (err) {
        alert(err.response?.data?.message || "Registration failed!");
      } finally {
        this.loading = false;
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

.register-btn:disabled {
  opacity: 0.7;
  cursor: wait;
}

.register-btn:hover:not(:disabled) {
  background-color: #e91e63;
}
</style>
