<template>
  <div v-if="!isLoading && course" class="course-shell">
    <section class="hero-card">
      <div class="hero-copy">
        <router-link to="/my-learning" class="back-link">Back to My Learning</router-link>
        <p class="eyebrow">Course Workspace</p>
        <h1>{{ course.title }}</h1>
        <p class="description">{{ course.description }}</p>

        <div class="hero-meta">
          <span>Instructor: {{ course.instructor }}</span>
          <span>{{ course.level }}</span>
          <span>{{ course.duration }}</span>
        </div>

        <div class="hero-actions">
          <router-link
            v-if="course.nextLessonId"
            :to="`/learning/${course.id}/lessons/${course.nextLessonId}`"
            class="primary-btn"
          >
            Continue Lesson
          </router-link>
          <a
            v-if="course.materials.length"
            :href="course.materials[0].url || '#'"
            class="secondary-btn"
            target="_blank"
            rel="noopener"
            :download="course.materials[0].downloadable ? course.materials[0].name : null"
          >
            Download Materials
          </a>
        </div>
      </div>

      <aside class="progress-card">
        <p class="progress-label">Overall Progress</p>
        <strong>{{ course.progressPercent }}%</strong>
        <div class="progress-bar">
          <span :style="{ width: `${course.progressPercent}%` }"></span>
        </div>
        <div class="progress-stats">
          <div>
            <span>Lessons</span>
            <strong>{{ course.completedLessons }}/{{ course.totalLessons }}</strong>
          </div>
          <div>
            <span>Materials</span>
            <strong>{{ course.materials.length }}</strong>
          </div>
        </div>
      </aside>
    </section>

    <section class="content-grid">
      <div class="module-panel">
        <div v-for="module in course.modules" :key="module.id" class="module-card">
          <div class="module-header">
            <div>
              <h2>{{ module.title }}</h2>
              <p>{{ module.completedLessons }}/{{ module.totalLessons }} lessons completed</p>
            </div>
            <span class="module-pill">
              {{ module.totalLessons ? Math.round((module.completedLessons / module.totalLessons) * 100) : 0 }}%
            </span>
          </div>
          <p v-if="module.description" class="module-description">{{ module.description }}</p>

          <div class="lesson-list">
            <router-link
              v-for="lesson in module.lessons"
              :key="lesson.id"
              :to="`/learning/${course.id}/lessons/${lesson.id}`"
              class="lesson-item"
              :class="lesson.status"
            >
              <div>
                <span class="lesson-type">{{ lesson.type }}</span>
                <h3>{{ lesson.title }}</h3>
                <p>{{ lesson.duration }} · {{ statusLabel(lesson.status) }}</p>
                <small v-if="lesson.shortDescription">{{ lesson.shortDescription }}</small>
              </div>
              <span class="lesson-arrow">Open</span>
            </router-link>
          </div>
        </div>
      </div>

      <aside class="sidebar">
        <div class="sidebar-card">
          <h3>Included Materials</h3>
          <ul>
            <li v-for="item in course.materials" :key="item.id || item.name">
              <a :href="item.url || '#'" target="_blank" rel="noopener" :download="item.downloadable ? item.name : null">
                <strong>{{ item.name }}</strong>
                <span>{{ item.type }} · {{ item.size || 'Download available' }}</span>
              </a>
            </li>
          </ul>
        </div>

        <div class="sidebar-card">
          <h3>Course Snapshot</h3>
          <div class="snapshot-row">
            <span>Modules</span>
            <strong>{{ course.modules.length }}</strong>
          </div>
          <div class="snapshot-row">
            <span>Total Lessons</span>
            <strong>{{ course.totalLessons }}</strong>
          </div>
          <div class="snapshot-row">
            <span>Next Step</span>
            <strong>{{ nextLessonTitle }}</strong>
          </div>
        </div>
      </aside>
    </section>
  </div>

  <div v-else-if="isLoading" class="missing-state">
    <h1>Loading course workspace...</h1>
  </div>

  <div v-else class="missing-state">
    <h1>Course not found</h1>
    <router-link to="/my-learning">Return to My Learning</router-link>
  </div>
</template>

<script>
import api from "../api/axios";

export default {
  name: "LearningCourse",
  data() {
    return {
      course: null,
      isLoading: true,
    };
  },
  async created() {
    await this.loadCourse();
  },
  computed: {
    nextLessonTitle() {
      if (!this.course || !this.course.nextLessonId) {
        return "Course completed";
      }

      for (const module of this.course.modules) {
        const lesson = module.lessons.find((item) => item.id === this.course.nextLessonId);
        if (lesson) {
          return lesson.title;
        }
      }

      return "Next lesson";
    },
  },
  methods: {
    async loadCourse() {
      try {
        const res = await api.get(`/users/me/learning/${this.$route.params.courseId}`);
        this.course = res.data.course;
      } catch (error) {
        console.error("Error loading learning workspace:", error);
        this.course = null;
      } finally {
        this.isLoading = false;
      }
    },
    statusLabel(status) {
      if (status === "completed") return "Completed";
      if (status === "in_progress") return "In Progress";
      return "Locked";
    },
  },
};
</script>

<style scoped>
.course-shell {
  min-height: 100vh;
  padding: 44px 24px 80px;
  background:
    radial-gradient(circle at top right, rgba(255, 133, 186, 0.2), transparent 28%),
    linear-gradient(180deg, #fff8fb 0%, #fff2f7 100%);
}

.hero-card,
.content-grid {
  max-width: 1180px;
  margin: 0 auto;
}

.hero-card {
  display: grid;
  grid-template-columns: 1.2fr 0.8fr;
  gap: 22px;
  margin-bottom: 28px;
}

.hero-copy,
.progress-card,
.module-card,
.sidebar-card {
  background: rgba(255, 255, 255, 0.95);
  border: 1px solid rgba(255, 116, 177, 0.14);
  border-radius: 26px;
  box-shadow: 0 18px 45px rgba(167, 54, 110, 0.08);
}

.hero-copy {
  padding: 30px;
}

.back-link {
  display: inline-block;
  margin-bottom: 14px;
  color: #a32463;
  font-weight: 700;
}

.eyebrow {
  margin: 0 0 10px;
  text-transform: uppercase;
  letter-spacing: 0.16em;
  font-size: 12px;
  color: #ca4e87;
  font-weight: 700;
}

.hero-copy h1 {
  margin: 0;
  font-size: clamp(2rem, 4vw, 3rem);
  color: #521a37;
}

.description {
  margin: 14px 0 20px;
  color: #6c5864;
  line-height: 1.7;
  max-width: 720px;
}

.hero-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  color: #876874;
  font-size: 14px;
  margin-bottom: 22px;
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.primary-btn,
.secondary-btn {
  min-height: 46px;
  padding: 0 18px;
  border-radius: 999px;
  border: none;
  text-decoration: none;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.primary-btn {
  color: white;
  background: linear-gradient(135deg, #ff4da6, #ff86c5);
}

.secondary-btn {
  color: #a32463;
  background: #fff0f7;
}

.progress-card {
  padding: 26px;
}

.progress-label {
  margin: 0 0 10px;
  color: #8e6c7a;
  text-transform: uppercase;
  font-size: 12px;
  letter-spacing: 0.16em;
  font-weight: 700;
}

.progress-card strong {
  color: #7d1e50;
  font-size: 46px;
}

.progress-bar {
  margin: 16px 0 20px;
  height: 14px;
  background: #f7dbe8;
  border-radius: 999px;
  overflow: hidden;
}

.progress-bar span {
  display: block;
  height: 100%;
  background: linear-gradient(90deg, #ff5fa8, #ff87bf);
}

.progress-stats {
  display: grid;
  gap: 14px;
}

.progress-stats div {
  display: flex;
  justify-content: space-between;
  color: #735f69;
}

.content-grid {
  display: grid;
  grid-template-columns: 1.2fr 0.8fr;
  gap: 22px;
}

.module-panel {
  display: grid;
  gap: 18px;
}

.module-card {
  padding: 24px;
}

.module-header {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  align-items: start;
  margin-bottom: 18px;
}

.module-header h2 {
  margin: 0 0 8px;
  color: #4f1d35;
  font-size: 22px;
}

.module-header p {
  margin: 0;
  color: #8d6e7c;
}

.module-description {
  margin: 0 0 16px;
  color: #705964;
  line-height: 1.7;
}

.module-pill {
  padding: 7px 12px;
  border-radius: 999px;
  background: #fff0f7;
  color: #a32463;
  font-weight: 700;
}

.lesson-list {
  display: grid;
  gap: 12px;
}

.lesson-item {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  align-items: center;
  padding: 16px 18px;
  border-radius: 18px;
  text-decoration: none;
  border: 1px solid #f3dbe7;
  background: #fff8fb;
}

.lesson-item.completed {
  background: #f1fbf6;
  border-color: #d3efdf;
}

.lesson-item.in_progress {
  background: #fff7ea;
  border-color: #f8e2b0;
}

.lesson-type {
  display: inline-block;
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  color: #b04b7e;
  font-weight: 700;
  margin-bottom: 8px;
}

.lesson-item h3 {
  margin: 0 0 6px;
  color: #4f1d35;
  font-size: 18px;
}

.lesson-item p {
  margin: 0 0 4px;
  color: #7d6470;
  font-size: 14px;
}

.lesson-item small {
  color: #8a6b79;
  line-height: 1.6;
}

.lesson-arrow {
  color: #a32463;
  font-weight: 700;
}

.sidebar {
  display: grid;
  gap: 18px;
  align-content: start;
}

.sidebar-card {
  padding: 24px;
}

.sidebar-card h3 {
  margin: 0 0 16px;
  color: #4f1d35;
}

.sidebar-card ul {
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  gap: 14px;
}

.sidebar-card li,
.sidebar-card li a {
  display: grid;
  gap: 4px;
}

.sidebar-card li a {
  text-decoration: none;
  padding: 10px 12px;
  border-radius: 12px;
  background: #fff8fb;
  border: 1px solid #f2dbe6;
}

.sidebar-card li strong,
.snapshot-row strong {
  color: #5b2140;
}

.sidebar-card li span,
.snapshot-row span {
  color: #7e6572;
  font-size: 14px;
}

.snapshot-row {
  display: flex;
  justify-content: space-between;
  padding: 12px 0;
  border-top: 1px solid #f3dbe7;
}

.snapshot-row:first-of-type {
  border-top: none;
  padding-top: 0;
}

.missing-state {
  min-height: 70vh;
  display: grid;
  place-items: center;
  text-align: center;
  padding: 24px;
}

@media (max-width: 980px) {
  .hero-card,
  .content-grid {
    grid-template-columns: 1fr;
  }
}
</style>
