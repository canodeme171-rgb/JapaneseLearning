<template>
  <nav class="navbar">
    <h2 class="logo">🌸 Kotoba-Learning</h2>

    <ul class="nav-links">
      <li>
        <router-link to="/" class="nav-item" exact-active-class="active">Trang chủ</router-link>
      </li>
      <li>
        <router-link to="/courses" class="nav-item" exact-active-class="active">Khóa học</router-link>
      </li>

      <!-- Chưa đăng nhập -->
      <li v-if="!user">
        <router-link to="/login" class="nav-item">Đăng nhập</router-link>
      </li>
      <li v-if="!user">
        <router-link to="/register" class="nav-item">Đăng ký</router-link>
      </li>

      <!-- Đã đăng nhập -->
      <li
        v-if="user"
        class="dropdown"
        @mouseenter="showMenu = true"
        @mouseleave="showMenu = false"
      >
        <div class="user-info">
          <img :src="user.avatar || avatarDefault" alt="avatar" class="avatar" />
          <span>{{ user.name }}</span>
        </div>

        <!-- Dropdown menu -->
        <transition name="fade-slide">
          <ul v-if="showMenu" class="dropdown-menu">
            <li><router-link to="/profile">Hồ sơ</router-link></li>
            <li @click="logout">Đăng xuất</li>
          </ul>
        </transition>
      </li>
    </ul>
  </nav>
</template>

<script>
import avatarDefault from "../assets/avatar-default.png";

export default {
  data() {
    return {
      user: null,
      showMenu: false,
      avatarDefault,
    };
  },
  mounted() {
    const userData = localStorage.getItem("user");
    if (userData) this.user = JSON.parse(userData);

    // Theo dõi thay đổi login/logout
    window.addEventListener("storage", () => {
      const updatedUser = localStorage.getItem("user");
      this.user = updatedUser ? JSON.parse(updatedUser) : null;
    });
  },
  methods: {
    logout() {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      this.user = null;
      this.$router.push("/login");
    },
  },
};
</script>

<style scoped>
/* === Navbar tổng thể === */
.navbar {
  background: linear-gradient(90deg, #ffc4d6, #ffb6c1);
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 14px 60px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.logo {
  font-weight: bold;
  color: #a20067;
}

/* === Menu ngang === */
.nav-links {
  list-style: none;
  display: flex;
  align-items: center;
  gap: 18px;
}

/* === Mục menu === */
.nav-item {
  text-decoration: none;
  color: #5a0055;
  padding: 8px 14px;
  border-radius: 10px;
  transition: all 0.3s ease;
}

.nav-item:hover {
  background: rgba(255, 255, 255, 0.6);
  transform: translateY(-2px);
  box-shadow: 0 3px 6px rgba(0, 0, 0, 0.15);
}

.active {
  background: white;
  color: #d10075;
  font-weight: bold;
}

/* === Dropdown === */
.dropdown {
  position: relative;
  cursor: pointer;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 8px;
}

.avatar {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  border: 2px solid white;
  transition: transform 0.3s;
}

.user-info:hover .avatar {
  transform: scale(1.1);
}

/* === Dropdown menu chính === */
.dropdown-menu {
  position: absolute;
  top: 45px;
  right: 0;
  width: 160px;
  background: white;
  border-radius: 10px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  padding: 10px 0;

  /* Fix dấu chấm */
  list-style: none;
  padding-left: 0;

  display: flex;
  flex-direction: column;
  gap: 2px;
  z-index: 20;
}

.dropdown-menu li {
  padding: 10px 15px;
  color: #5a0055;
  list-style: none;
  transition: 0.25s ease;
}

.dropdown-menu li:hover {
  background: #ffe4ec;
  color: #d10075;
}

.dropdown-menu a {
  text-decoration: none;
  color: inherit;
}

/* === Animation dropdown === */
.fade-slide-enter-active,
.fade-slide-leave-active {
  transition: all 0.25s ease;
}

.fade-slide-enter-from {
  opacity: 0;
  transform: translateY(-8px);
}

.fade-slide-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}
</style>
