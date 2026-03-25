<template>
  <div class="home">

    <!-- HERO SECTION -->
    <section class="hero">
      <h1>Học tiếng Nhật dễ dàng & hiệu quả 🇯🇵</h1>
      <p>
        Từ sơ cấp đến luyện thi JLPT – học mọi lúc, mọi nơi cùng
        <strong>Kotoba-Learning</strong>
      </p>

      <div class="hero-actions">
        <router-link to="/courses" class="primary-btn">Xem khóa học</router-link>
      </div>
    </section>

    <!-- FEATURED COURSES -->
    <section>
      <h3 class="section-title">🌸 Khóa học nổi bật 🌸</h3>

      <transition-group
        name="fade-slide"
        tag="div"
        class="featured-list"
        v-if="featuredCourses.length"
      >
        <div
          v-for="(course, index) in featuredCourses"
          :key="course._id"
          class="featured-card"
          :style="{ animationDelay: index * 0.1 + 's' }"
        >
          <img :src="course.image" :alt="course.title" />
          <h4>{{ course.title }}</h4>
          <p>{{ course.description }}</p>
          <p class="price">{{ course.price.toLocaleString() }}đ</p>
          <router-link :to="'/courses/' + course._id" class="btn">
            Xem chi tiết
          </router-link>
        </div>
      </transition-group>

      <p v-else class="loading">⏳ Đang tải khóa học nổi bật...</p>
    </section>



    <!-- WHY CHOOSE US -->
    <section class="why-section">
      <h3 class="section-title">✨ Vì sao chọn Kotoba-Learning?</h3>

      <div class="why-list">
        <div class="why-card">👩‍🏫 Giảng viên kinh nghiệm</div>
        <div class="why-card">📖 Lộ trình học rõ ràng</div>
        <div class="why-card">⏰ Học mọi lúc, mọi nơi</div>
        <div class="why-card">🎓 Cam kết đầu ra</div>
      </div>
    </section>

    <!-- CALL TO ACTION -->
    <section class="cta">
      <h2>Bắt đầu hành trình chinh phục tiếng Nhật ngay hôm nay 🚀</h2>
      <router-link to="/courses" class="primary-btn big">
        Khám phá khóa học
      </router-link>
    </section>

  </div>
</template>

<script>
import api from "../api/axios";

export default {
  name: "Home",
  data() {
    return {
      featuredCourses: [],
    };
  },
  async created() {
    try {
      const res = await api.get("/courses/featured");
      this.featuredCourses = res.data;
    } catch (error) {
      console.error("Lỗi khi tải khóa học nổi bật:", error);
    }
  },
};
</script>

<style scoped>
.home {
  background: #fff0f5;
  min-height: 100vh;
  text-align: center;
}

/* HERO */
.hero {
  padding: 80px 20px;
  background: linear-gradient(135deg, #ffe4ec, #fff0f5);
}

.hero h1 {
  font-size: 36px;
  color: #d10075;
  margin-bottom: 15px;
}

.hero p {
  font-size: 18px;
  color: #555;
  margin-bottom: 30px;
}

.hero-actions {
  display: flex;
  justify-content: center;
  gap: 15px;
}

/* BUTTONS */
.primary-btn {
  background: #ff4da6;
  color: white;
  padding: 12px 22px;
  border-radius: 10px;
  text-decoration: none;
  font-weight: bold;
}

.primary-btn.big {
  font-size: 18px;
  padding: 14px 30px;
}

.outline-btn {
  border: 2px solid #ff4da6;
  color: #ff4da6;
  padding: 12px 22px;
  border-radius: 10px;
  text-decoration: none;
}

/* SECTION */
.section-title {
  margin: 60px 0 30px;
  color: #ff4da6;
  font-weight: bold;
}

/* FEATURED COURSES */
.featured-list {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 25px;
}

.featured-card {
  background: white;
  width: 260px;
  padding: 20px;
  border-radius: 16px;
  box-shadow: 0 4px 10px rgba(255, 105, 180, 0.25);
  opacity: 0;
  animation: fadeSlide 0.6s ease forwards;
}

.featured-card img {
  width: 100%;
  height: 150px;
  object-fit: cover;
  border-radius: 10px;
}

.price {
  color: #e04391;
  font-weight: bold;
}

.btn {
  display: inline-block;
  margin-top: 10px;
  background: #ff4da6;
  color: white;
  padding: 6px 12px;
  border-radius: 8px;
  text-decoration: none;
}

/* CATEGORY */
.category-list {
  display: flex;
  justify-content: center;
  gap: 20px;
  flex-wrap: wrap;
}

.category-card {
  background: white;
  padding: 20px 25px;
  border-radius: 14px;
  font-weight: bold;
  box-shadow: 0 4px 10px rgba(255, 105, 180, 0.2);
}

/* WHY */
.why-section {
  margin-top: 40px;
}

.why-list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  max-width: 900px;
  margin: 0 auto;
  gap: 20px;
}

.why-card {
  background: white;
  padding: 25px;
  border-radius: 16px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
}

/* CTA */
.cta {
  margin: 80px 0;
}

/* ANIMATION */
@keyframes fadeSlide {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.fade-slide-enter-active {
  animation: fadeSlide 0.6s ease forwards;
}

.loading {
  color: #888;
  padding: 40px;
}
</style>
