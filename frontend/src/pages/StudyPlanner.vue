<template>
  <div class="planner-page">
    <section class="planner-hero">
      <div class="hero-copy">
        <p class="eyebrow">Study Planner</p>
        <h1>Stay consistent with a clear weekly plan</h1>
        <p>
          Organize your learning around realistic milestones, protected focus blocks,
          and the next lessons that matter most for your current courses.
        </p>
      </div>

      <div class="planner-summary">
        <div class="summary-card">
          <span>This week</span>
          <strong>{{ planner.length }} study blocks</strong>
        </div>
        <div class="summary-card">
          <span>Focus target</span>
          <strong>{{ totalPlannedMinutes }} min</strong>
        </div>
        <div class="summary-card">
          <span>Current streak</span>
          <strong>{{ planner.length ? planner.length : 0 }} days</strong>
        </div>
      </div>
    </section>

    <section class="planner-grid">
      <article class="panel schedule-panel">
        <div class="panel-head">
          <div>
            <p class="eyebrow">Weekly Rhythm</p>
            <h2>Your learning schedule</h2>
          </div>
          <router-link to="/my-learning" class="text-link">Open My Learning</router-link>
        </div>

        <form class="planner-form" @submit.prevent="createPlan">
          <input v-model="form.title" type="text" placeholder="Study block title" required />
          <input v-model="form.date" type="date" required />
          <input v-model="form.time" type="time" required />
          <input v-model.number="form.duration" type="number" min="15" step="15" placeholder="Duration (min)" required />
          <select v-model="form.courseId">
            <option value="">No course selected</option>
            <option v-for="course in courses" :key="course.id" :value="course.id">
              {{ course.title }}
            </option>
          </select>
          <input v-model="form.note" type="text" placeholder="Optional note" />
          <button class="primary-btn" type="submit" :disabled="isSubmitting">
            {{ isSubmitting ? "Saving..." : "Add Study Block" }}
          </button>
        </form>

        <div class="schedule-list" v-if="planner.length">
          <div v-for="item in planner" :key="item._id" class="schedule-item">
            <div class="schedule-day">
              <strong>{{ formatDate(item.date) }}</strong>
              <span>{{ item.time }}</span>
            </div>
            <div class="schedule-content">
              <h3>{{ item.title }}</h3>
              <p>{{ item.note || item.course?.title || 'General self-study block' }}</p>
            </div>
            <div class="schedule-actions">
              <span class="duration-pill">{{ item.duration }} min</span>
              <button type="button" class="delete-btn" @click="deletePlan(item._id)">Remove</button>
            </div>
          </div>
        </div>

        <div v-else class="empty-panel">
          <p>No study sessions planned yet. Add your first block above.</p>
        </div>
      </article>

      <aside class="side-stack">
        <article class="panel focus-panel" v-if="featuredCourse && featuredLesson">
          <p class="eyebrow">Current Focus</p>
          <h2>Recommended next step</h2>
          <div class="focus-card">
            <span class="status-pill">In Progress</span>
            <h3>{{ featuredCourse.title }}</h3>
            <p>{{ featuredLesson.title }}</p>
            <small>{{ featuredLesson.type }} • {{ featuredLesson.duration }}</small>
            <router-link
              :to="`/learning/${featuredCourse.id}/lessons/${featuredLesson.id}`"
              class="primary-btn"
            >
              Resume Lesson
            </router-link>
          </div>
        </article>

        <article class="panel goal-panel">
          <p class="eyebrow">Goals</p>
          <h2>What this planner now does</h2>
          <ul>
            <li>Each plan can be linked to a real enrolled course.</li>
            <li>You can remove outdated sessions and keep your schedule current.</li>
          </ul>
        </article>
      </aside>
    </section>
  </div>
</template>

<script>
import api from "../api/axios";

const initialForm = () => ({
  title: "",
  date: "",
  time: "",
  duration: 45,
  note: "",
  courseId: "",
});

export default {
  name: "StudyPlanner",
  data() {
    return {
      planner: [],
      courses: [],
      isSubmitting: false,
      form: initialForm(),
    };
  },
  async created() {
    await Promise.all([this.loadPlanner(), this.loadCourses()]);
  },
  computed: {
    totalPlannedMinutes() {
      return this.planner.reduce((total, item) => total + (Number(item.duration) || 0), 0);
    },
    featuredCourse() {
      return this.courses.find((course) => course.progressPercent < 100) || this.courses[0] || null;
    },
    featuredLesson() {
      if (!this.featuredCourse?.nextLessonId) {
        return null;
      }

      for (const module of this.featuredCourse.modules || []) {
        const lesson = module.lessons.find((item) => item.id === this.featuredCourse.nextLessonId);
        if (lesson) {
          return lesson;
        }
      }

      return null;
    },
  },
  methods: {
    async loadPlanner() {
      try {
        const res = await api.get("/users/me/planner");
        this.planner = res.data.planner || [];
      } catch (error) {
        console.error("Error loading planner:", error);
        this.planner = [];
      }
    },
    async loadCourses() {
      try {
        const res = await api.get("/users/me/learning");
        this.courses = res.data.courses || [];
      } catch (error) {
        console.error("Error loading learning courses for planner:", error);
        this.courses = [];
      }
    },
    async createPlan() {
      try {
        this.isSubmitting = true;
        const res = await api.post("/users/me/planner", {
          ...this.form,
          courseId: this.form.courseId || null,
        });
        this.planner = res.data.planner || [];
        this.form = initialForm();
      } catch (error) {
        console.error("Error creating planner item:", error);
        alert(error.response?.data?.message || "Unable to save planner item.");
      } finally {
        this.isSubmitting = false;
      }
    },
    async deletePlan(plannerId) {
      try {
        const res = await api.delete(`/users/me/planner/${plannerId}`);
        this.planner = res.data.planner || [];
      } catch (error) {
        console.error("Error deleting planner item:", error);
        alert(error.response?.data?.message || "Unable to delete planner item.");
      }
    },
    formatDate(date) {
      return new Intl.DateTimeFormat("en-GB", {
        day: "2-digit",
        month: "short",
      }).format(new Date(date));
    },
  },
};
</script>

<style scoped>
.planner-page {
  min-height: 100vh;
  padding: 44px 24px 80px;
  background:
    radial-gradient(circle at top left, rgba(255, 119, 182, 0.16), transparent 28%),
    linear-gradient(180deg, #fff8fb 0%, #fff3f8 100%);
}

.planner-hero,
.planner-grid {
  max-width: 1180px;
  margin: 0 auto;
}

.planner-hero {
  display: grid;
  grid-template-columns: 1.2fr 0.8fr;
  gap: 24px;
  margin-bottom: 28px;
}

.hero-copy,
.summary-card,
.panel,
.empty-panel {
  background: rgba(255, 255, 255, 0.95);
  border: 1px solid rgba(255, 116, 177, 0.14);
  border-radius: 28px;
  box-shadow: 0 18px 44px rgba(167, 54, 110, 0.08);
}

.hero-copy {
  padding: 30px;
}

.eyebrow {
  margin: 0 0 12px;
  text-transform: uppercase;
  letter-spacing: 0.18em;
  font-size: 12px;
  font-weight: 700;
  color: #cf4d88;
}

.hero-copy h1,
.panel h2,
.schedule-content h3,
.focus-card h3 {
  margin: 0;
  color: #4f1d35;
}

.panel h2 {
  line-height: 1.2;
}

.hero-copy h1 {
  font-size: clamp(2rem, 4vw, 3.2rem);
  line-height: 1.05;
}

.hero-copy p:last-child {
  margin: 16px 0 0;
  color: #6f5965;
  line-height: 1.8;
}

.planner-summary {
  display: grid;
  gap: 14px;
}

.summary-card {
  padding: 18px 20px;
  display: grid;
  gap: 8px;
}

.summary-card span {
  color: #8d6d7d;
  font-size: 13px;
}

.summary-card strong {
  color: #7c1b4f;
  font-size: 28px;
}

.planner-grid {
  display: grid;
  grid-template-columns: 1.15fr 0.85fr;
  gap: 24px;
}

.panel {
  padding: 28px;
}

.panel-head {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  align-items: end;
  margin-bottom: 20px;
}

.text-link {
  color: #a32463;
  text-decoration: none;
  font-weight: 700;
}

.planner-form {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  margin-bottom: 18px;
}

.planner-form input,
.planner-form select {
  min-height: 48px;
  padding: 0 14px;
  border-radius: 16px;
  border: 1px solid #f2dbe6;
  background: #fffafd;
}

.planner-form .primary-btn {
  border: none;
  cursor: pointer;
}

.schedule-list,
.side-stack {
  display: grid;
  gap: 16px;
}

.schedule-item {
  display: grid;
  grid-template-columns: 130px 1fr auto;
  gap: 18px;
  padding: 18px;
  border-radius: 22px;
  background: #fffafd;
  border: 1px solid #f2dbe6;
  align-items: center;
}

.schedule-day {
  display: grid;
  gap: 6px;
}

.schedule-day strong {
  color: #4f1d35;
}

.schedule-day span,
.schedule-content p,
.focus-card small,
.goal-panel li,
.empty-panel p {
  color: #6f5965;
}

.schedule-content p {
  margin: 10px 0 0;
  line-height: 1.7;
}

.schedule-actions {
  display: grid;
  gap: 10px;
  justify-items: end;
}

.duration-pill,
.status-pill {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 34px;
  padding: 0 12px;
  border-radius: 999px;
  font-weight: 700;
  font-size: 13px;
}

.duration-pill {
  background: #fff0f7;
  color: #a32463;
}

.status-pill {
  width: fit-content;
  background: #fff0c4;
  color: #8a5d00;
}

.delete-btn,
.primary-btn {
  min-height: 44px;
  padding: 0 16px;
  border-radius: 999px;
  border: none;
  font-weight: 700;
}

.primary-btn {
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: fit-content;
  background: linear-gradient(135deg, #ff4da6, #ff86c5);
  color: white;
}

.delete-btn {
  background: #fff0f7;
  color: #a32463;
  cursor: pointer;
}

.focus-card {
  border-radius: 24px;
  background: #fffafd;
  border: 1px solid #f2dbe6;
  padding: 18px;
  display: grid;
  gap: 12px;
}

.focus-panel .panel-head,
.focus-panel .eyebrow,
.focus-panel h2 {
  position: relative;
  z-index: 1;
}

.focus-panel h2 {
  margin-bottom: 2px;
  max-width: 260px;
}

.focus-panel .focus-card {
  margin-top: 12px;
}

.goal-panel ul {
  margin: 16px 0 0;
  padding-left: 18px;
  display: grid;
  gap: 12px;
  line-height: 1.7;
}

.empty-panel {
  padding: 24px;
}

@media (max-width: 980px) {
  .planner-hero,
  .planner-grid,
  .schedule-item,
  .planner-form {
    grid-template-columns: 1fr;
  }

  .panel-head {
    flex-direction: column;
    align-items: start;
  }

  .schedule-actions {
    justify-items: start;
  }
}
</style>
