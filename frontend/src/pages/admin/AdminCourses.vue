<template>
  <div class="admin-courses-page">
    <section class="page-hero">
      <div class="hero-copy">
        <p class="eyebrow">Admin Courses</p>
        <h1>Manage the course catalog</h1>
        <p>
          Review every course in the system, update the core metadata, and create
          new entries for the learner catalog.
        </p>
      </div>

      <div class="hero-actions">
        <router-link to="/admin/dashboard" class="secondary-btn">Back to Dashboard</router-link>
        <router-link to="/admin/users" class="secondary-btn">Manage Users</router-link>
        <router-link to="/admin/courses/new" class="primary-btn">Add New Course</router-link>
      </div>
    </section>

    <section v-if="isLoading" class="state-panel">
      <h2>Loading courses...</h2>
    </section>

    <section v-else-if="courses.length" class="course-grid">
      <article v-for="course in courses" :key="course._id" class="course-card">
        <img :src="course.image" :alt="course.title" class="course-image" />

        <div class="card-body">
          <div class="topline">
            <span>{{ course.level || "All levels" }}</span>
            <span>{{ course.duration || "Flexible schedule" }}</span>
          </div>

          <h2>{{ course.title }}</h2>
          <p class="description">{{ course.description }}</p>

          <div class="meta-grid">
            <div>
              <span>Instructor</span>
              <strong>{{ course.instructor || "Unassigned" }}</strong>
            </div>
            <div>
              <span>Price</span>
              <strong>{{ formatPrice(course.price) }}</strong>
            </div>
            <div>
              <span>Enrollments</span>
              <strong>{{ course.enrollments || 0 }} students</strong>
            </div>
            <div>
              <span>Revenue</span>
              <strong>{{ formatPrice(course.revenue || 0) }}</strong>
            </div>
            <div>
              <span>Materials</span>
              <strong>{{ course.materials?.length || 0 }}</strong>
            </div>
            <div>
              <span>Modules</span>
              <strong>{{ course.modules || 0 }}</strong>
            </div>
            <div>
              <span>Lessons</span>
              <strong>{{ course.lessons || 0 }}</strong>
            </div>
            <div>
              <span>Featured</span>
              <strong>{{ course.isFeatured ? "Yes" : "No" }}</strong>
            </div>
          </div>

          <div class="card-actions">
            <router-link :to="`/admin/courses/${course._id}/edit`" class="secondary-btn">
              Edit
            </router-link>
            <button type="button" class="danger-btn" @click="removeCourse(course)">
              Delete
            </button>
          </div>
        </div>
      </article>
    </section>

    <section v-else class="state-panel">
      <h2>No courses found</h2>
      <router-link to="/admin/courses/new" class="primary-btn">Create your first course</router-link>
    </section>
  </div>
</template>

<script>
import api from "../../api/axios";

export default {
  name: "AdminCourses",
  data() {
    return {
      courses: [],
      isLoading: true,
    };
  },
  async created() {
    await this.loadCourses();
  },
  methods: {
    async loadCourses() {
      try {
        this.isLoading = true;
        const res = await api.get("/admin/courses/stats");
        this.courses = res.data?.stats || [];
      } catch (error) {
        console.error("Error loading admin courses:", error);
        this.courses = [];
      } finally {
        this.isLoading = false;
      }
    },
    formatPrice(value) {
      return `${(value || 0).toLocaleString()} VND`;
    },
    async removeCourse(course) {
      const confirmed = window.confirm(`Delete "${course.title}" from the catalog?`);
      if (!confirmed) {
        return;
      }

      try {
        await api.delete(`/courses/${course._id}`);
        this.courses = this.courses.filter((item) => item._id !== course._id);
      } catch (error) {
        console.error("Error deleting course:", error);
        alert(error.response?.data?.message || "Unable to delete this course.");
      }
    },
  },
};
</script>

<style scoped>
.admin-courses-page {
  min-height: 100vh;
  padding: 44px 24px 80px;
  background:
    radial-gradient(circle at top left, rgba(255, 119, 182, 0.16), transparent 26%),
    linear-gradient(180deg, #fff8fb 0%, #fff2f7 100%);
}

.page-hero,
.course-grid,
.state-panel {
  max-width: 1180px;
  margin: 0 auto;
}

.page-hero {
  display: flex;
  justify-content: space-between;
  gap: 24px;
  align-items: end;
  margin-bottom: 28px;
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
.course-card h2,
.state-panel h2 {
  margin: 0;
  color: #4f1d35;
}

.hero-copy p:last-child,
.description,
.meta-grid span {
  color: #6f5965;
  line-height: 1.7;
}

.hero-actions,
.card-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.primary-btn,
.secondary-btn,
.danger-btn {
  min-height: 46px;
  padding: 0 18px;
  border-radius: 999px;
  border: none;
  text-decoration: none;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.primary-btn {
  color: white;
  background: linear-gradient(135deg, #ff4da6, #ff86c5);
}

.secondary-btn {
  color: #a32463;
  background: #fff0f7;
}

.danger-btn {
  color: white;
  background: #d93d6f;
}

.course-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 24px;
}

.course-card,
.state-panel {
  background: rgba(255, 255, 255, 0.95);
  border: 1px solid rgba(255, 116, 177, 0.14);
  border-radius: 28px;
  box-shadow: 0 18px 44px rgba(167, 54, 110, 0.08);
}

.course-card {
  overflow: hidden;
}

.course-image {
  width: 100%;
  height: 220px;
  object-fit: cover;
  background: #fde8f2;
}

.card-body {
  padding: 24px;
}

.topline {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  color: #8d6d7d;
  font-size: 13px;
  margin-bottom: 12px;
}

.description {
  margin: 12px 0 18px;
}

.meta-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
  margin-bottom: 20px;
}

.meta-grid div {
  background: #fff8fb;
  border: 1px solid #f2dbe6;
  border-radius: 18px;
  padding: 16px;
  display: grid;
  gap: 6px;
}

.meta-grid strong {
  color: #5b2140;
}

.state-panel {
  min-height: 220px;
  display: grid;
  place-items: center;
  text-align: center;
  padding: 24px;
  gap: 16px;
}

@media (max-width: 980px) {
  .page-hero,
  .course-grid {
    grid-template-columns: 1fr;
    display: grid;
  }

  .page-hero {
    align-items: start;
  }

  .meta-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
