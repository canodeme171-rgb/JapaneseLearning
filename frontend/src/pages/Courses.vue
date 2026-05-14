<template>
  <div class="courses-page">
    <section class="catalog-hero">
      <div class="hero-copy">
        <p class="eyebrow">Course Catalog</p>
        <h1>Choose the right Japanese course for your next step</h1>
        <p>
          Browse focused learning paths for conversation, grammar, and kanji.
          Each course is designed to give you a clear structure, practical exercises,
          and a smoother study routine.
        </p>
      </div>

      <div class="hero-stats">
        <div class="stat-card">
          <span>Available Courses</span>
          <strong>{{ courses.length }}</strong>
        </div>
        <div class="stat-card">
          <span>Learning Tracks</span>
          <strong>3</strong>
        </div>
        <div class="stat-card">
          <span>Study Style</span>
          <strong>Self-paced</strong>
        </div>
      </div>
    </section>

    <section class="catalog-filters">
      <label>
        <span>Search</span>
        <input v-model="filters.search" type="search" placeholder="Search title, instructor, level..." @input="scheduleLoad" />
      </label>
      <label>
        <span>Level</span>
        <input v-model="filters.level" type="text" placeholder="Beginner, N5..." @input="scheduleLoad" />
      </label>
      <label>
        <span>Sort</span>
        <select v-model="filters.sort" @change="loadCourses">
          <option value="newest">Newest</option>
          <option value="rating-desc">Top rated</option>
          <option value="price-asc">Price low to high</option>
          <option value="price-desc">Price high to low</option>
          <option value="title-asc">Title A-Z</option>
        </select>
      </label>
      <button type="button" class="reset-btn" @click="resetFilters">Reset</button>
    </section>

    <section class="catalog-grid" v-if="courses.length">
      <article v-for="course in courses" :key="course._id" class="course-card">
        <div class="card-media">
          <img :src="course.image" :alt="course.title" />
          <span class="card-badge">{{ resolveTag(course) }}</span>
        </div>

        <div class="card-body">
          <div class="card-topline">
            <span>{{ resolveLevel(course) }}</span>
            <span>{{ resolveLessons(course) }} lessons</span>
            <span>{{ ratingLabel(course) }}</span>
          </div>

          <h2>{{ course.title }}</h2>
          <p class="card-description">{{ course.description }}</p>

          <div class="card-highlights">
            <span>{{ resolveDuration(course) }}</span>
            <span>{{ resolveFormat(course) }}</span>
          </div>

          <div class="card-footer">
            <p class="price">{{ course.price.toLocaleString() }} VND</p>
            <router-link :to="'/courses/' + course._id" class="details-btn">
              View Details
            </router-link>
          </div>
        </div>
      </article>
    </section>

    <div v-else class="loading-state">
      <h2>{{ isLoading ? "Loading courses..." : "No courses match your filters" }}</h2>
    </div>
  </div>
</template>

<script>
import api from "../api/axios";

const courseUIMap = {
  "tieng nhat giao tiep": {
    tag: "Conversation",
    format: "Speaking focused",
  },
  "ngu phap n5": {
    tag: "Grammar",
    format: "Pattern based",
  },
  "kanji can ban": {
    tag: "Kanji",
    format: "Memory drills",
  },
  "japanese communication": {
    tag: "Conversation",
    format: "Speaking focused",
  },
  "n5 grammar": {
    tag: "Grammar",
    format: "Pattern based",
  },
  "basic kanji": {
    tag: "Kanji",
    format: "Memory drills",
  },
};

export default {
  name: "Courses",
  data() {
    return {
      courses: [],
      isLoading: true,
      searchTimer: null,
      filters: {
        search: "",
        level: "",
        sort: "newest",
      },
    };
  },
  async created() {
    await this.loadCourses();
  },
  beforeUnmount() {
    clearTimeout(this.searchTimer);
  },
  methods: {
    async loadCourses() {
    try {
      this.isLoading = true;
      const res = await api.get("/courses", {
        params: {
          search: this.filters.search || undefined,
          level: this.filters.level || undefined,
          sort: this.filters.sort === "newest" ? undefined : this.filters.sort,
        },
      });
      this.courses = res.data;
    } catch (error) {
      console.error("Error loading courses:", error);
      this.courses = [];
    } finally {
      this.isLoading = false;
    }
    },
    scheduleLoad() {
      clearTimeout(this.searchTimer);
      this.searchTimer = setTimeout(() => this.loadCourses(), 300);
    },
    resetFilters() {
      this.filters = { search: "", level: "", sort: "newest" };
      this.loadCourses();
    },
    normalizeTitle(title = "") {
      return title
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/đ/g, "d")
        .replace(/Đ/g, "D")
        .toLowerCase()
        .trim();
    },
    getCourseUI(course = {}) {
      const normalizedTitle = this.normalizeTitle(course.title);

      return (
        courseUIMap[normalizedTitle] || {
          tag: "Japanese",
          format: "Self-paced",
        }
      );
    },
    resolveTag(course) {
      return this.getCourseUI(course).tag;
    },
    resolveLevel(course) {
      return course.level || "All levels";
    },
    resolveLessons(course) {
      return course.modules?.reduce((total, module) => total + (module.lessons?.length || 0), 0) || 0;
    },
    resolveDuration(course) {
      return course.duration || "Flexible schedule";
    },
    resolveFormat(course) {
      return this.getCourseUI(course).format;
    },
    ratingLabel(course) {
      const summary = course.ratingSummary || {};
      return summary.reviewCount ? `${summary.averageRating} / 5 (${summary.reviewCount})` : "No ratings yet";
    },
  },
};
</script>

<style scoped>
.courses-page {
  min-height: 100vh;
  padding: 44px 24px 80px;
  background:
    radial-gradient(circle at top left, rgba(255, 123, 184, 0.16), transparent 24%),
    linear-gradient(180deg, #fff7fb 0%, #fff2f7 100%);
}

.catalog-hero,
.catalog-filters,
.catalog-grid,
.loading-state {
  max-width: 1180px;
  margin: 0 auto;
}

.catalog-hero {
  display: grid;
  grid-template-columns: 1.2fr 0.8fr;
  gap: 24px;
  margin-bottom: 30px;
}

.hero-copy,
.stat-card,
.course-card {
  background: rgba(255, 255, 255, 0.94);
  border: 1px solid rgba(255, 116, 177, 0.14);
  border-radius: 28px;
  box-shadow: 0 18px 45px rgba(167, 54, 110, 0.08);
}

.hero-copy {
  padding: 32px;
}

.eyebrow {
  margin: 0 0 12px;
  text-transform: uppercase;
  letter-spacing: 0.18em;
  font-size: 12px;
  color: #ca4e87;
  font-weight: 700;
}

.hero-copy h1 {
  margin: 0;
  font-size: clamp(2.1rem, 4vw, 3.3rem);
  line-height: 1.05;
  color: #581b3c;
}

.hero-copy p:last-child {
  margin: 16px 0 0;
  color: #6c5663;
  line-height: 1.8;
  font-size: 16px;
}

.hero-stats {
  display: grid;
  gap: 14px;
}

.catalog-filters {
  margin-bottom: 24px;
  padding: 18px;
  display: grid;
  grid-template-columns: 1.4fr 1fr 1fr auto;
  gap: 14px;
  align-items: end;
  background: rgba(255, 255, 255, 0.94);
  border: 1px solid rgba(255, 116, 177, 0.14);
  border-radius: 24px;
}

.catalog-filters label {
  display: grid;
  gap: 8px;
  color: #6c5663;
  font-weight: 700;
  font-size: 13px;
}

.catalog-filters input,
.catalog-filters select {
  min-height: 44px;
  border: 1px solid #f1cfe0;
  border-radius: 14px;
  padding: 0 12px;
  font: inherit;
  color: #4d1d35;
  background: #fffafd;
}

.reset-btn {
  min-height: 44px;
  border: none;
  border-radius: 14px;
  padding: 0 16px;
  background: #fff0f7;
  color: #a32463;
  font-weight: 800;
  cursor: pointer;
}

.stat-card {
  padding: 20px 22px;
  display: grid;
  gap: 8px;
}

.stat-card span {
  color: #8f6d7d;
  font-size: 14px;
}

.stat-card strong {
  color: #7d1e50;
  font-size: 30px;
}

.catalog-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 24px;
}

.course-card {
  overflow: hidden;
}

.card-media {
  position: relative;
  height: 220px;
  background: #fde8f2;
}

.card-media img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.card-badge {
  position: absolute;
  top: 16px;
  left: 16px;
  padding: 7px 12px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.9);
  color: #a32463;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.card-body {
  padding: 22px;
}

.card-topline,
.card-highlights {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  color: #8e6979;
  font-size: 13px;
}

.card-topline {
  margin-bottom: 12px;
}

.card-highlights {
  margin-bottom: 18px;
}

.card-body h2 {
  margin: 0;
  color: #4d1d35;
  font-size: 28px;
  line-height: 1.15;
}

.card-description {
  margin: 12px 0 16px;
  color: #6d5662;
  line-height: 1.75;
  min-height: 84px;
}

.card-footer {
  display: flex;
  justify-content: space-between;
  gap: 14px;
  align-items: center;
}

.price {
  margin: 0;
  color: #d62d7e;
  font-weight: 800;
  font-size: 24px;
}

.details-btn {
  min-height: 44px;
  padding: 0 16px;
  border-radius: 999px;
  background: linear-gradient(135deg, #ff4da6, #ff86c5);
  color: white;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
}

.loading-state {
  min-height: 50vh;
  display: grid;
  place-items: center;
  text-align: center;
}

@media (max-width: 1040px) {
  .catalog-hero,
  .catalog-filters,
  .catalog-grid {
    grid-template-columns: 1fr;
  }
}
</style>
