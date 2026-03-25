<template>
  <div class="course-detail-wrapper">
    <div class="course-detail" v-if="course">
      <div class="detail-container">
        <img :src="course.image" :alt="course.title" class="course-image" />

        <div class="course-info">
          <h2>{{ course.title }}</h2>
          <p class="description">{{ course.description }}</p>

          <p class="price">
            💰 Giá: <span>{{ course.price.toLocaleString() }}đ</span>
          </p>

          <button class="enroll-btn" @click="goPayment">Đăng ký ngay</button>
        </div>
      </div>
    </div>

    <div v-else class="loading">
      ⏳ Đang tải thông tin khóa học...
    </div>
  </div>
</template>

<script>
import api from "../api/axios";

export default {
  name: "CourseDetail",
  data() {
    return {
      course: null,
    };
  },
  async created() {
    const id = this.$route.params.id;
    try {
      const res = await api.get(`/courses/${id}`);
      this.course = res.data;
    } catch (err) {
      console.error(err);
    }
  },
  methods: {
    goPayment() {
      this.$router.push(`/payment/${this.course._id}`);
    },
  },
};
</script>

<style scoped>
/* Bọc toàn trang để tránh full width lỗi */
.course-detail-wrapper {
  display: flex;
  justify-content: center;
  padding: 40px 0;
  background: #fff0f5;
}

/* Khung chính */
.detail-container {
  display: flex;
  background: white;
  padding: 30px;
  border-radius: 16px;
  box-shadow: 0 6px 16px rgba(255, 105, 180, 0.25);
  max-width: 900px;
  width: 90%;
  gap: 30px;
}

.course-image {
  width: 350px;
  height: 230px;
  border-radius: 12px;
  object-fit: cover;
  box-shadow: 0 4px 12px rgba(255, 105, 180, 0.2);
}

.course-info h2 {
  color: #e04391;
  font-size: 28px;
  margin-bottom: 10px;
}

.description {
  color: #555;
  margin-bottom: 20px;
  line-height: 1.6;
}

.price span {
  color: #ff4da6;
  font-weight: bold;
}

.enroll-btn {
  background: linear-gradient(135deg, #ff4da6, #ff80bf);
  border: none;
  padding: 12px 25px;
  color: white;
  font-weight: bold;
  border-radius: 8px;
  cursor: pointer;
  transition: 0.3s ease;
}

.enroll-btn:hover {
  transform: scale(1.05);
}

/* Loading */
.loading {
  text-align: center;
  padding: 50px;
  color: gray;
}
</style>
