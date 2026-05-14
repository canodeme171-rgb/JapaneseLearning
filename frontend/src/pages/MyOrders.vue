<template>
  <div class="orders-page">
    <section class="orders-hero">
      <div>
        <p class="eyebrow">My Orders</p>
        <h1>Track your course payments</h1>
        <p>Review pending payment requests, confirmed enrollments, and payment references.</p>
      </div>
      <router-link to="/courses" class="secondary-btn">Browse Courses</router-link>
    </section>

    <section class="stats-grid">
      <article class="stat-card">
        <span>Total Orders</span>
        <strong>{{ orders.length }}</strong>
      </article>
      <article class="stat-card">
        <span>Pending</span>
        <strong>{{ statusCount("pending") }}</strong>
      </article>
      <article class="stat-card">
        <span>Paid</span>
        <strong>{{ statusCount("paid") }}</strong>
      </article>
    </section>

    <section class="orders-panel">
      <div class="panel-head">
        <div>
          <p class="eyebrow">Payment History</p>
          <h2>Recent orders</h2>
        </div>
        <button class="ghost-btn" @click="loadOrders" :disabled="isLoading">
          {{ isLoading ? "Loading..." : "Refresh" }}
        </button>
      </div>

      <div v-if="isLoading" class="empty-state">
        <p>Loading your orders...</p>
      </div>

      <div v-else-if="!orders.length" class="empty-state">
        <p>You have not submitted any payment requests yet.</p>
        <router-link to="/courses" class="primary-btn">Explore Courses</router-link>
      </div>

      <div v-else class="orders-list">
        <article v-for="order in orders" :key="order._id" class="order-card">
          <img :src="order.courseId?.image" :alt="order.courseId?.title || 'Course'" />

          <div class="order-copy">
            <div class="order-topline">
              <span class="status-pill" :class="order.status">{{ order.status }}</span>
              <span>{{ formatDate(order.createdAt) }}</span>
            </div>
            <h2>{{ order.courseId?.title || "Deleted course" }}</h2>
            <p>{{ order.courseId?.instructor || "Unknown instructor" }}</p>
            <div class="order-meta">
              <span>{{ formatCurrency(order.amount) }}</span>
              <span>{{ order.paymentReference || "No reference" }}</span>
              <span>{{ order.payerName || "No payer name" }}</span>
            </div>
            <div class="proof-line" v-if="order.proofImage?.url">
              <a :href="assetUrl(order.proofImage.url)" target="_blank" rel="noopener">View payment proof</a>
              <small v-if="order.transferTime">Transferred {{ formatDateTime(order.transferTime) }}</small>
            </div>
          </div>

          <div class="order-action">
            <router-link
              v-if="order.status === 'paid'"
              :to="`/learning/${order.courseId?._id}`"
              class="primary-btn"
            >
              Start Learning
            </router-link>
            <span v-else-if="order.status === 'pending'" class="soft-note">
              Waiting for admin confirmation
            </span>
            <router-link v-else :to="`/payment/${order.courseId?._id}`" class="secondary-btn">
              Submit Again
            </router-link>
          </div>
        </article>
      </div>
    </section>
  </div>
</template>

<script>
import api from "../api/axios";

export default {
  name: "MyOrders",
  data() {
    return {
      orders: [],
      isLoading: false,
    };
  },
  created() {
    this.loadOrders();
  },
  methods: {
    async loadOrders() {
      try {
        this.isLoading = true;
        const res = await api.get("/orders/me");
        this.orders = res.data.orders || [];
      } catch (error) {
        console.error("Error loading my orders:", error);
        this.orders = [];
      } finally {
        this.isLoading = false;
      }
    },
    statusCount(status) {
      return this.orders.filter((order) => order.status === status).length;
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
    formatDateTime(value) {
      if (!value) return "Unknown";
      return new Intl.DateTimeFormat("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }).format(new Date(value));
    },
    assetUrl(path = "") {
      if (!path) return "";
      if (/^https?:\/\//i.test(path)) return path;
      const apiBase = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
      return `${apiBase.replace(/\/api\/?$/, "")}${path}`;
    },
  },
};
</script>

<style scoped>
.orders-page {
  min-height: 100vh;
  padding: 44px 24px 80px;
  background:
    radial-gradient(circle at top left, rgba(255, 119, 182, 0.14), transparent 26%),
    linear-gradient(180deg, #fff8fb 0%, #fff2f7 100%);
}

.orders-hero,
.stats-grid,
.orders-panel {
  max-width: 1180px;
  margin: 0 auto;
}

.orders-hero,
.orders-panel,
.stat-card {
  background: rgba(255, 255, 255, 0.95);
  border: 1px solid rgba(255, 116, 177, 0.14);
  border-radius: 24px;
  box-shadow: 0 18px 44px rgba(167, 54, 110, 0.08);
}

.orders-hero {
  padding: 30px;
  display: flex;
  justify-content: space-between;
  gap: 24px;
  align-items: center;
  margin-bottom: 22px;
}

.eyebrow {
  margin: 0 0 10px;
  text-transform: uppercase;
  letter-spacing: 0.16em;
  font-size: 12px;
  font-weight: 700;
  color: #cf4d88;
}

.orders-hero h1,
.orders-panel h2,
.order-card h2,
.stat-card strong {
  margin: 0;
  color: #4f1d35;
}

.orders-hero h1 {
  font-size: clamp(2rem, 4vw, 3rem);
}

.orders-hero p,
.order-copy p,
.order-topline,
.soft-note,
.stat-card span {
  color: #6f5965;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
  margin-bottom: 22px;
}

.stat-card {
  padding: 20px;
  display: grid;
  gap: 8px;
}

.stat-card strong {
  font-size: 30px;
}

.orders-panel {
  padding: 26px;
}

.panel-head {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  align-items: end;
  margin-bottom: 18px;
}

.orders-list {
  display: grid;
  gap: 14px;
}

.order-card {
  display: grid;
  grid-template-columns: 120px 1fr auto;
  gap: 18px;
  align-items: center;
  padding: 16px;
  border: 1px solid #f2dbe6;
  border-radius: 16px;
  background: #fffafd;
}

.order-card img {
  width: 120px;
  height: 84px;
  object-fit: cover;
  border-radius: 10px;
  background: #fde8f2;
}

.order-copy {
  display: grid;
  gap: 8px;
}

.order-topline,
.order-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
}

.order-meta span {
  color: #7c1b4f;
  font-weight: 700;
}

.proof-line {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
}

.proof-line a {
  color: #a32463;
  font-weight: 700;
}

.proof-line small {
  color: #806674;
}

.status-pill {
  padding: 6px 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 800;
  text-transform: capitalize;
}

.status-pill.pending {
  background: #fff4d8;
  color: #8a5a00;
}

.status-pill.paid {
  background: #e7f8ee;
  color: #14743d;
}

.status-pill.cancelled,
.status-pill.refunded {
  background: #ffe9ee;
  color: #9c2040;
}

.primary-btn,
.secondary-btn,
.ghost-btn {
  min-height: 42px;
  border: none;
  border-radius: 999px;
  padding: 0 16px;
  text-decoration: none;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.primary-btn {
  background: linear-gradient(135deg, #ff4da6, #ff86c5);
  color: white;
}

.secondary-btn,
.ghost-btn {
  background: #fff0f7;
  color: #a32463;
}

.empty-state {
  min-height: 180px;
  display: grid;
  place-items: center;
  gap: 12px;
  text-align: center;
  color: #6f5965;
}

@media (max-width: 820px) {
  .orders-hero,
  .stats-grid,
  .order-card {
    grid-template-columns: 1fr;
  }

  .orders-hero,
  .panel-head {
    align-items: start;
    flex-direction: column;
  }

  .order-card img {
    width: 100%;
    height: 180px;
  }
}
</style>
