<template>
  <div class="courses">
    <h2>🌸 Danh sách khóa học 🌸</h2>

    <div class="course-list" v-if="courses.length">
      <div v-for="course in courses" :key="course._id" class="course-card">
        <img :src="course.image" :alt="course.title" />
        <h3>{{ course.title }}</h3>
        <p>{{ course.description }}</p>
        <p class="price">{{ course.price.toLocaleString() }}đ</p>
        <router-link :to="'/courses/' + course._id" class="btn">Xem chi tiết</router-link>
      </div>
    </div>

    <p v-else>⏳ Đang tải dữ liệu khóa học...</p>
  </div>
</template>

<script>
import api from "../api/axios";

export default {
  name: "Courses",
  data() {
    return {
      courses: [],
    };
  },
  async created() {
    try {
      const res = await api.get("/courses");
      this.courses = res.data;
    } catch (error) {
      console.error("Lỗi khi tải khóa học:", error);
    }
  },
};
</script>

<style scoped>
.courses {
  text-align: center;
  padding: 40px 20px;
  background: #fff0f5;
  min-height: 80vh;
}

.course-list {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 20px;
  margin-top: 30px;
}

.course-card {
  background: white;
  border: 1px solid #f8c8dc;
  border-radius: 12px;
  width: 280px;
  padding: 15px;
  box-shadow: 0 4px 10px rgba(255, 105, 180, 0.2);
  transition: transform 0.3s, box-shadow 0.3s;
}
.course-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 6px 16px rgba(255, 105, 180, 0.3);
}
.course-card img {
  width: 100%;
  border-radius: 10px;
  object-fit: cover;
  height: 160px;
}
.price {
  color: #ff4da6;
  font-weight: bold;
}
.btn {
  display: inline-block;
  margin-top: 10px;
  background: #ff4da6;
  color: white;
  padding: 8px 12px;
  border-radius: 8px;
  text-decoration: none;
  transition: 0.3s;
}
.btn:hover {
  background: #e04391;
}
</style>
