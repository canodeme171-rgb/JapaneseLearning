<template>
  <div class="learning-page">
    <section class="learning-hero">
      <div>
        <p class="eyebrow">Learning Hub</p>
        <h1>Keep your momentum going</h1>
        <p class="hero-copy">
          Track your enrolled courses, jump back into your next lesson, and
          monitor progress at a glance.
        </p>
      </div>
      <div class="hero-summary">
        <div class="summary-card">
          <span class="summary-label">Active Courses</span>
          <strong>{{ activeCourses }}</strong>
        </div>
        <div class="summary-card">
          <span class="summary-label">Completed Courses</span>
          <strong>{{ completedCourses }}</strong>
        </div>
        <div class="summary-card">
          <span class="summary-label">Lessons Finished</span>
          <strong>{{ totalCompletedLessons }}</strong>
        </div>
      </div>
    </section>

    <section v-if="!isLoading && courses.length" class="course-grid">
      <article v-for="course in courses" :key="course.id" class="course-card">
        <img :src="course.thumbnail" :alt="course.title" class="thumbnail" />

        <div class="course-body">
          <div class="course-meta">
            <span class="status-pill" :class="{ complete: course.progressPercent === 100 }">
              {{ course.progressPercent === 100 ? "Completed" : "In Progress" }}
            </span>
            <span>{{ course.level }}</span>
            <span v-if="course.price !== null">{{ course.price.toLocaleString() }} VND</span>
          </div>

          <h2>{{ course.title }}</h2>
          <p class="subtitle">{{ course.description }}</p>
          <p class="instructor">Instructor: {{ course.instructor }}</p>

          <div class="progress-block">
            <div class="progress-labels">
              <span>{{ course.completedLessons }}/{{ course.totalLessons }} lessons completed</span>
              <strong>{{ course.progressPercent }}%</strong>
            </div>
            <div class="progress-bar">
              <span :style="{ width: `${course.progressPercent}%` }"></span>
            </div>
          </div>

          <div class="card-actions">
            <router-link :to="`/learning/${course.id}`" class="primary-btn">
              {{ course.progressPercent === 100 ? "Review Course" : "Continue Learning" }}
            </router-link>
            <router-link
              v-if="course.nextLessonId"
              :to="`/learning/${course.id}/lessons/${course.nextLessonId}`"
              class="secondary-btn"
            >
              Open Next Lesson
            </router-link>
          </div>
        </div>
      </article>
    </section>

    <div v-else-if="!isLoading" class="empty-panel">
      <h2>No enrolled courses yet</h2>
      <p>Once you complete checkout, your courses will appear here with real progress tracking.</p>
      <router-link to="/courses" class="primary-btn">Browse Courses</router-link>
    </div>

    <div v-else class="loading-panel">
      <h2>Syncing your learning dashboard...</h2>
    </div>
  </div>
</template>

<script>
import api from "../api/axios";

export default {
  name: "MyLearning",
  data() {
    return {
      courses: [],
      isLoading: true,
    };
  },
  async created() {
    try {
      const res = await api.get("/users/me/learning");
      this.courses = res.data.courses || [];
    } catch (error) {
      console.error("Error loading learning courses:", error);
      this.courses = [];
    } finally {
      this.isLoading = false;
    }
  },
  computed: {
    activeCourses() {
      return this.courses.filter((course) => course.progressPercent < 100).length;
    },
    completedCourses() {
      return this.courses.filter((course) => course.progressPercent === 100).length;
    },
    totalCompletedLessons() {
      return this.courses.reduce((total, course) => total + course.completedLessons, 0);
    },
  },
};
</script>

<style scoped>
.learning-page {
  min-height: 100vh;
  background:
    radial-gradient(circle at top left, rgba(255, 118, 181, 0.18), transparent 34%),
    linear-gradient(180deg, #fff7fb 0%, #fff4f8 100%);
  padding: 48px 24px 80px;
}

.learning-hero {
  max-width: 1180px;
  margin: 0 auto 36px;
  display: grid;
  grid-template-columns: 1.3fr 0.9fr;
  gap: 24px;
  align-items: start;
}

.eyebrow {
  text-transform: uppercase;
  letter-spacing: 0.18em;
  font-size: 12px;
  font-weight: 700;
  color: #d14587;
  margin: 0 0 12px;
}

.learning-hero h1 {
  margin: 0;
  font-size: clamp(2rem, 4vw, 3.2rem);
  line-height: 1.05;
  color: #66123f;
}

.hero-copy {
  max-width: 680px;
  margin: 14px 0 0;
  font-size: 16px;
  line-height: 1.7;
  color: #6a5662;
}

.hero-summary {
  display: grid;
  gap: 14px;
}

.summary-card,
.course-card,
.empty-panel {
  background: rgba(255, 255, 255, 0.9);
  border: 1px solid rgba(255, 116, 177, 0.18);
  border-radius: 20px;
  box-shadow: 0 14px 34px rgba(167, 54, 110, 0.08);
}

.summary-card {
  padding: 18px 20px;
}

.summary-label {
  display: block;
  color: #8f6e7d;
  font-size: 13px;
  margin-bottom: 8px;
}

.summary-card strong {
  color: #7c1b4f;
  font-size: 30px;
}

.course-grid,
.loading-panel,
.empty-panel {
  max-width: 1180px;
  margin: 0 auto;
}

.course-grid {
  display: grid;
  gap: 24px;
}

.course-card {
  display: grid;
  grid-template-columns: 320px 1fr;
  gap: 24px;
  overflow: hidden;
}

.thumbnail {
  width: 100%;
  height: 100%;
  min-height: 280px;
  object-fit: cover;
}

.course-body {
  padding: 28px 28px 26px 0;
}

.course-meta {
  display: flex;
  gap: 10px;
  align-items: center;
  flex-wrap: wrap;
  color: #7d6470;
  font-size: 13px;
  margin-bottom: 12px;
}

.status-pill {
  padding: 6px 10px;
  border-radius: 999px;
  background: #fff3c8;
  color: #8a5d00;
  font-weight: 700;
}

.status-pill.complete {
  background: #dff5e7;
  color: #1f7a49;
}

.course-body h2 {
  margin: 0;
  color: #46192f;
  font-size: 28px;
}

.subtitle {
  margin: 12px 0 10px;
  color: #6d5662;
  font-size: 16px;
  line-height: 1.7;
}

.instructor {
  margin: 0 0 20px;
  color: #9b7688;
  font-weight: 600;
}

.progress-block {
  margin-bottom: 24px;
}

.progress-labels {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  color: #6d5662;
  font-size: 14px;
  margin-bottom: 10px;
}

.progress-labels strong {
  color: #a32463;
}

.progress-bar {
  height: 12px;
  background: #f9d8e8;
  border-radius: 999px;
  overflow: hidden;
}

.progress-bar span {
  display: block;
  height: 100%;
  background: linear-gradient(90deg, #ff5fa8, #ff87bf);
  border-radius: inherit;
}

.card-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.primary-btn,
.secondary-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 46px;
  padding: 0 18px;
  border-radius: 999px;
  font-weight: 700;
  text-decoration: none;
}

.primary-btn {
  color: white;
  background: linear-gradient(135deg, #ff4da6, #ff86c5);
}

.secondary-btn {
  color: #9c245f;
  background: #fff0f7;
}

.loading-panel,
.empty-panel {
  min-height: 280px;
  display: grid;
  place-items: center;
  text-align: center;
  padding: 24px;
}

.empty-panel p {
  max-width: 560px;
  color: #6d5662;
}

@media (max-width: 900px) {
  .learning-hero {
    grid-template-columns: 1fr;
  }

  .course-card {
    grid-template-columns: 1fr;
  }

  .course-body {
    padding: 0 22px 22px;
  }

  .thumbnail {
    min-height: 220px;
  }
}
</style>
