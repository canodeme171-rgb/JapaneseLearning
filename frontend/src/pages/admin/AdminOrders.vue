<template>
  <div class="admin-orders-page">
    <section class="admin-hero">
      <div>
        <p class="eyebrow">Order Management</p>
        <h1>Review payments and course access</h1>
        <p>Track bank-transfer references, revenue, and enrollment status from one screen.</p>
      </div>
      <div class="hero-actions">
        <router-link to="/admin/dashboard" class="secondary-btn">Dashboard</router-link>
        <router-link to="/admin/users" class="secondary-btn">Users</router-link>
        <router-link to="/admin/courses" class="secondary-btn">Courses</router-link>
      </div>
    </section>

    <section class="toolbar">
      <input v-model="searchQuery" type="search" placeholder="Search customer, email, course, reference" />
      <select v-model="statusFilter">
        <option value="all">All statuses</option>
        <option value="pending">Pending</option>
        <option value="paid">Paid</option>
        <option value="cancelled">Cancelled</option>
        <option value="refunded">Refunded</option>
      </select>
      <button class="primary-btn" @click="loadOrders" :disabled="loading">
        {{ loading ? "Loading..." : "Refresh" }}
      </button>
    </section>

    <section class="stats-grid">
      <article class="stat-card">
        <span>Total Orders</span>
        <strong>{{ orders.length }}</strong>
      </article>
      <article class="stat-card">
        <span>Paid Revenue</span>
        <strong>{{ formatCurrency(paidRevenue) }}</strong>
      </article>
      <article class="stat-card">
        <span>Pending</span>
        <strong>{{ statusCount("pending") }}</strong>
      </article>
    </section>

    <section class="orders-panel">
      <div v-if="orders.length" class="orders-list">
        <article v-for="order in orders" :key="order._id" class="order-row">
          <div class="course-cell">
            <img :src="order.courseId?.image" :alt="order.courseId?.title || 'Course'" />
            <div>
              <strong>{{ order.courseId?.title || "Deleted course" }}</strong>
              <span>{{ order.courseId?.instructor || "Unknown instructor" }}</span>
            </div>
          </div>

          <div class="customer-cell">
            <strong>{{ order.userId?.name || "Unknown user" }}</strong>
            <span>{{ order.userId?.email }}</span>
          </div>

          <div class="meta-cell">
            <span>{{ formatCurrency(order.amount) }}</span>
            <small>{{ formatDate(order.createdAt) }}</small>
            <small>{{ order.paymentReference || "No reference" }}</small>
            <small>{{ order.payerName || "No payer name" }}</small>
            <small v-if="order.payerBank">{{ order.payerBank }}</small>
            <a v-if="order.proofImage?.url" :href="assetUrl(order.proofImage.url)" target="_blank" rel="noopener">
              View proof
            </a>
          </div>

          <div class="status-cell">
            <span class="status-pill" :class="order.status">{{ order.status }}</span>
            <textarea v-model="order.note" rows="2" placeholder="Verification note"></textarea>
            <select :value="order.status" @change="updateStatus(order, $event.target.value)">
              <option value="pending">Pending</option>
              <option value="paid">Paid</option>
              <option value="cancelled">Cancelled</option>
              <option value="refunded">Refunded</option>
            </select>
          </div>
        </article>
      </div>

      <div v-else class="empty-state">
        <p>No orders found for the current filter.</p>
      </div>
    </section>
  </div>
</template>

<script>
import api from "../../api/axios";

export default {
  name: "AdminOrders",
  data() {
    return {
      orders: [],
      loading: false,
      searchQuery: "",
      statusFilter: "all",
    };
  },
  computed: {
    paidRevenue() {
      return this.orders
        .filter((order) => order.status === "paid")
        .reduce((sum, order) => sum + (order.amount || 0), 0);
    },
  },
  watch: {
    statusFilter() {
      this.loadOrders();
    },
    searchQuery() {
      clearTimeout(this.searchTimer);
      this.searchTimer = setTimeout(() => this.loadOrders(), 300);
    },
  },
  mounted() {
    this.loadOrders();
  },
  beforeUnmount() {
    clearTimeout(this.searchTimer);
  },
  methods: {
    async loadOrders() {
      try {
        this.loading = true;
        const res = await api.get("/orders/admin", {
          params: {
            status: this.statusFilter,
            search: this.searchQuery,
          },
        });
        this.orders = res.data.orders || [];
      } catch (error) {
        console.error("Error loading orders:", error);
        alert(error.response?.data?.message || "Failed to load orders");
      } finally {
        this.loading = false;
      }
    },
    async updateStatus(order, status) {
      try {
        const res = await api.patch(`/orders/admin/${order._id}/status`, {
          status,
          note: order.note || "",
        });
        const index = this.orders.findIndex((item) => item._id === order._id);
        if (index !== -1) {
          this.orders.splice(index, 1, res.data.order);
        }
      } catch (error) {
        console.error("Error updating order:", error);
        alert(error.response?.data?.message || "Failed to update order status");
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
.admin-orders-page {
  min-height: 100vh;
  padding: 44px 24px 80px;
  background: linear-gradient(180deg, #fff8fb 0%, #fff3f7 100%);
}

.admin-hero,
.toolbar,
.stats-grid,
.orders-panel {
  max-width: 1180px;
  margin: 0 auto;
}

.admin-hero {
  display: flex;
  justify-content: space-between;
  gap: 24px;
  padding: 30px;
  background: white;
  border: 1px solid rgba(255, 116, 177, 0.14);
  border-radius: 24px;
  box-shadow: 0 18px 44px rgba(167, 54, 110, 0.08);
}

.eyebrow {
  margin: 0 0 10px;
  text-transform: uppercase;
  letter-spacing: 0.16em;
  font-size: 12px;
  font-weight: 700;
  color: #cf4d88;
}

.admin-hero h1 {
  margin: 0;
  color: #4f1d35;
  font-size: clamp(2rem, 4vw, 3rem);
}

.admin-hero p,
.course-cell span,
.customer-cell span,
.meta-cell small,
.stat-card span {
  color: #6f5965;
}

.hero-actions,
.toolbar {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: center;
}

.toolbar {
  margin-top: 22px;
  padding: 18px;
  background: white;
  border-radius: 18px;
  border: 1px solid #f2dbe6;
}

.toolbar input,
.toolbar select,
.status-cell select,
.status-cell textarea {
  min-height: 42px;
  border: 1px solid #f2dbe6;
  border-radius: 8px;
  padding: 0 12px;
  background: white;
  color: #4f1d35;
}

.status-cell textarea {
  min-height: 58px;
  padding: 10px 12px;
  resize: vertical;
  font: inherit;
}

.toolbar input {
  flex: 1;
  min-width: 260px;
}

.primary-btn,
.secondary-btn {
  min-height: 42px;
  border: none;
  border-radius: 8px;
  padding: 0 16px;
  font-weight: 700;
  cursor: pointer;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
}

.primary-btn {
  background: #ff4da6;
  color: white;
}

.secondary-btn {
  background: #fff0f7;
  color: #a32463;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
  margin-top: 22px;
}

.stat-card,
.orders-panel {
  background: white;
  border: 1px solid #f2dbe6;
  border-radius: 18px;
  box-shadow: 0 12px 30px rgba(167, 54, 110, 0.06);
}

.stat-card {
  padding: 20px;
  display: grid;
  gap: 8px;
}

.stat-card strong {
  color: #4f1d35;
  font-size: 28px;
}

.orders-panel {
  margin-top: 22px;
  padding: 16px;
}

.orders-list {
  display: grid;
  gap: 12px;
}

.order-row {
  display: grid;
  grid-template-columns: 1.35fr 1fr 0.75fr 0.75fr;
  gap: 16px;
  align-items: center;
  padding: 14px;
  border: 1px solid #f3dce7;
  border-radius: 12px;
  background: #fffafd;
}

.course-cell {
  display: flex;
  align-items: center;
  gap: 12px;
}

.course-cell img {
  width: 64px;
  height: 64px;
  object-fit: cover;
  border-radius: 8px;
  background: #fde8f2;
}

.course-cell div,
.customer-cell,
.meta-cell,
.status-cell {
  display: grid;
  gap: 5px;
}

.course-cell strong,
.customer-cell strong,
.meta-cell span {
  color: #4f1d35;
}

.meta-cell a {
  color: #a32463;
  font-weight: 700;
}

.status-pill {
  width: fit-content;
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

.empty-state {
  padding: 40px;
  text-align: center;
  color: #6f5965;
}

@media (max-width: 980px) {
  .admin-hero,
  .order-row,
  .stats-grid {
    grid-template-columns: 1fr;
    display: grid;
  }

  .hero-actions {
    align-items: stretch;
  }
}
</style>
