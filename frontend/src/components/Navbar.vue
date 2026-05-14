<template>
  <nav class="navbar">
    <h2 class="logo">Kotoba-Learning</h2>

    <ul class="nav-links">
      <li>
        <router-link to="/" class="nav-item" exact-active-class="active">Home</router-link>
      </li>
      <li>
        <router-link to="/courses" class="nav-item" exact-active-class="active">Courses</router-link>
      </li>
      <li v-if="!user">
        <router-link to="/login" class="nav-item">Login</router-link>
      </li>
      <li v-if="!user">
        <router-link to="/register" class="nav-item">Register</router-link>
      </li>
      <li v-if="user && user.role !== 'admin'">
        <router-link to="/my-learning" class="nav-item" exact-active-class="active">My Learning</router-link>
      </li>
      <li v-if="user && user.role !== 'admin'">
        <router-link to="/planner" class="nav-item" exact-active-class="active">Planner</router-link>
      </li>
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

        <transition name="fade-slide">
          <ul v-if="showMenu" class="dropdown-menu">
            <li class="menu-profile">
              <div class="menu-avatar-wrap">
                <img :src="user.avatar || avatarDefault" alt="avatar" class="menu-avatar" />
              </div>
              <div class="menu-profile-copy">
                <strong>{{ user.name }}</strong>
                <span>{{ user.role === 'admin' ? 'Administrator account' : 'Learning account' }}</span>
              </div>
            </li>
            <li class="menu-divider" aria-hidden="true"></li>
            <li class="menu-label">Account</li>
            <li><router-link to="/profile">Profile</router-link></li>
            <li v-if="user.role !== 'admin'"><router-link to="/my-orders">My Orders</router-link></li>
            <li v-if="user.role !== 'admin'"><router-link to="/settings">Settings</router-link></li>
            <li v-if="user.role !== 'admin'"><router-link to="/certificates">Certificates</router-link></li>
            <li v-if="user.role !== 'admin'"><router-link to="/support">Support</router-link></li>
            <li v-if="user.role === 'admin'"><router-link to="/admin/dashboard">Dashboard</router-link></li>
            <li v-if="user.role === 'admin'"><router-link to="/admin/orders">Orders</router-link></li>
            <li class="menu-divider" aria-hidden="true"></li>
            <li class="logout-item" @click="logout">Logout</li>
          </ul>
        </transition>
      </li>
    </ul>
  </nav>
</template>

<script>
import avatarDefault from "../assets/avatar-default.png";
import { authState, clearAuthSession } from "../stores/auth";

export default {
  data() {
    return {
      authState,
      showMenu: false,
      avatarDefault,
    };
  },
  computed: {
    user() {
      return this.authState.user;
    },
  },
  methods: {
    logout() {
      clearAuthSession();
      this.showMenu = false;
      this.$router.push("/login");
    },
  },
};
</script>

<style scoped>
.navbar {
  position: sticky;
  top: 0;
  z-index: 50;
  background: linear-gradient(90deg, rgba(255, 196, 214, 0.92), rgba(255, 182, 193, 0.92));
  backdrop-filter: blur(14px);
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 14px 60px;
  box-shadow: 0 10px 30px rgba(121, 24, 72, 0.08);
  border-bottom: 1px solid rgba(255, 255, 255, 0.45);
}

.logo {
  font-weight: bold;
  color: #a20067;
  letter-spacing: -0.03em;
  transition: transform 0.25s ease, opacity 0.25s ease;
}

.logo:hover {
  transform: translateY(-1px);
  opacity: 0.92;
}

.nav-links {
  list-style: none;
  display: flex;
  align-items: center;
  gap: 18px;
}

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

.dropdown {
  position: relative;
  cursor: pointer;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  border-radius: 999px;
  transition: background 0.25s ease, transform 0.25s ease;
}

.user-info:hover {
  background: rgba(255, 255, 255, 0.45);
  transform: translateY(-1px);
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

.dropdown-menu {
  position: absolute;
  top: 52px;
  right: 0;
  width: 220px;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(16px);
  border-radius: 18px;
  box-shadow: 0 24px 50px rgba(76, 23, 53, 0.18);
  border: 1px solid rgba(255, 116, 177, 0.14);
  padding: 10px;
  list-style: none;
  padding-left: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
  z-index: 20;
}

.dropdown-menu li {
  padding: 0;
  color: #5a0055;
  list-style: none;
  transition: 0.25s ease;
  border-radius: 14px;
}

.dropdown-menu li:hover {
  background: transparent;
}

.dropdown-menu li:not(.menu-label):not(.menu-profile):not(.menu-divider):hover {
  background: linear-gradient(135deg, rgba(255, 236, 244, 0.96), rgba(255, 244, 248, 0.96));
  color: #d10075;
  transform: translateX(1px);
}

.dropdown-menu a {
  display: block;
  width: 100%;
  padding: 11px 13px;
  color: inherit;
  border-radius: 14px;
}

.dropdown-menu li:not(.menu-label):not(.menu-profile):not(.menu-divider) {
  font-weight: 600;
}

.menu-label {
  padding: 4px 10px 6px;
  color: #a66d85 !important;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  cursor: default;
}

.menu-profile {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 6px 8px 8px;
  cursor: default;
}

.menu-avatar-wrap {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  padding: 2px;
  background: linear-gradient(135deg, #ff59b1, #ff89c7);
  box-shadow: 0 10px 20px rgba(255, 83, 175, 0.22);
}

.menu-avatar {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  object-fit: cover;
  background: white;
}

.menu-profile-copy {
  display: grid;
  gap: 3px;
}

.menu-profile-copy strong {
  color: #4f1d35;
  font-size: 14px;
  line-height: 1.1;
}

.menu-profile-copy span {
  color: #8d6d7d;
  font-size: 11px;
  line-height: 1.4;
}

.menu-divider {
  height: 1px;
  margin: 3px 2px;
  border-radius: 999px;
  background: linear-gradient(90deg, rgba(255, 116, 177, 0.06), rgba(255, 116, 177, 0.22), rgba(255, 116, 177, 0.06));
}

.logout-item {
  margin-top: 2px;
  padding: 11px 13px;
  color: #b02667 !important;
  background: rgba(255, 242, 247, 0.72);
  font-weight: 700;
  border-radius: 14px;
}

.logout-item:hover {
  background: linear-gradient(135deg, rgba(255, 232, 241, 0.98), rgba(255, 244, 248, 0.98)) !important;
  transform: translateX(1px);
}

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

@media (max-width: 900px) {
  .navbar {
    padding: 14px 20px;
    gap: 16px;
    flex-wrap: wrap;
  }

  .nav-links {
    flex-wrap: wrap;
    justify-content: flex-end;
    padding-left: 0;
    margin: 0;
  }
}
</style>
