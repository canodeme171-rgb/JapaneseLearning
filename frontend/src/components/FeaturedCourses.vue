<template>
  <section class="featured">
    <h2>Featured Courses</h2>
    <div class="course-grid">
      <div
        class="course-card"
        v-for="(course, index) in featuredCourses"
        :key="index"
      >
        <img
          class="course-image"
          :src="course.image"
          :alt="course.title"
        />
        <div class="course-info">
          <h3>{{ course.title }}</h3>
          <p>{{ course.description }}</p>
          <p class="price">{{ course.price.toLocaleString() }} VND</p>
          <button class="buy-btn" @click="goToCourse(course.id)">
            Enroll Now
          </button>
        </div>
      </div>
    </div>
  </section>
</template>

<script>
import api from "../api/axios";

export default {
  name: "FeaturedCourses",
  data() {
    return {
      featuredCourses: [],
    };
  },
  async mounted() {
    try {
      const res = await api.get("/courses/featured");
      this.featuredCourses = res.data;
    } catch (err) {
      console.error("Error loading featured courses:", err);
    }
  },
  methods: {
    goToCourse(id) {
      this.$router.push(`/courses/${id}`);
    },
  },
};
</script>

<style scoped>
.featured {
  background-color: #fffafc;
  padding: 40px 60px;
  text-align: center;
}

.featured h2 {
  font-size: 24px;
  color: #e91e63;
  margin-bottom: 30px;
}

.course-grid {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 25px;
}

.course-card {
  width: 280px;
  background-color: #fff;
  border-radius: 15px;
  box-shadow: 0 3px 8px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  transition: transform 0.2s ease;
}

.course-card:hover {
  transform: translateY(-5px);
}

.course-image {
  width: 100%;
  height: 180px;
  object-fit: cover;
}

.course-info {
  padding: 15px;
}

.course-info h3 {
  font-size: 18px;
  margin-bottom: 8px;
  color: #222;
}

.course-info p {
  font-size: 14px;
  color: #666;
  margin-bottom: 10px;
}

.price {
  color: #e91e63;
  font-weight: bold;
}

.buy-btn {
  background-color: #ff4081;
  color: white;
  border: none;
  border-radius: 8px;
  padding: 8px 12px;
  cursor: pointer;
  transition: 0.3s;
}

.buy-btn:hover {
  background-color: #e91e63;
}
</style>
