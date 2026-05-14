<template>
  <div v-if="course" class="course-detail-page">
    <section class="hero-shell">
      <div class="hero-copy">
        <router-link to="/courses" class="back-link">Back to Courses</router-link>
        <p class="eyebrow">{{ courseMeta.category }}</p>
        <h1>{{ course.title }}</h1>
        <p class="description">{{ course.description }}</p>

        <div class="meta-row">
          <span>{{ courseMeta.level }}</span>
          <span>{{ courseMeta.duration }}</span>
          <span>{{ courseMeta.lessonCount }} lessons</span>
          <span>Instructor: {{ courseMeta.instructor }}</span>
        </div>

        <div class="hero-actions">
          <a href="#curriculum" class="secondary-btn">Preview Curriculum</a>
        </div>
      </div>

      <aside class="purchase-card">
        <img :src="course.image" :alt="course.title" class="course-image" />

        <div class="purchase-body">
          <p class="price">{{ course.price.toLocaleString() }} VND</p>
          <div class="purchase-status" :class="courseAccessState">
            <strong>{{ courseAccessLabel }}</strong>
            <span>{{ courseAccessCopy }}</span>
          </div>

          <button
            class="primary-btn full-width"
            :class="{ muted: courseAccessState === 'pending' }"
            @click="handlePrimaryAction"
          >
            {{ primaryActionLabel }}
          </button>

          <ul class="includes-list">
            <li>{{ courseMeta.lessonCount }} structured lessons</li>
            <li>{{ courseMeta.materialCount }} downloadable resources</li>
            <li>Flexible self-paced access</li>
            <li>Guided exercises and review prompts</li>
          </ul>
        </div>
      </aside>
    </section>

    <section class="info-grid">
      <article class="info-card">
        <h2>What you will learn</h2>
        <div class="bullet-grid">
          <div v-for="item in courseMeta.outcomes" :key="item" class="bullet-item">
            <span class="bullet-icon">+</span>
            <p>{{ item }}</p>
          </div>
        </div>
      </article>

      <article class="info-card">
        <h2>This course includes</h2>
        <div class="feature-list">
          <div v-for="item in courseMeta.includes" :key="item.label" class="feature-item">
            <strong>{{ item.value }}</strong>
            <span>{{ item.label }}</span>
          </div>
        </div>
      </article>
    </section>

    <section id="curriculum" class="curriculum-card">
      <div class="section-header">
        <div>
          <p class="eyebrow">Curriculum Preview</p>
          <h2>Course roadmap</h2>
        </div>
        <span class="curriculum-summary">
          {{ courseMeta.modules.length }} modules · {{ courseMeta.lessonCount }} lessons
        </span>
      </div>

      <div class="module-list">
        <article v-for="module in courseMeta.modules" :key="module.title" class="module-item">
          <div class="module-heading">
            <div>
              <h3>{{ module.title }}</h3>
              <p>{{ module.lessons.length }} lessons</p>
            </div>
            <span>{{ module.duration }}</span>
          </div>

          <ul class="lesson-preview">
            <li v-for="lesson in module.lessons" :key="lesson">{{ lesson }}</li>
          </ul>
        </article>
      </div>
    </section>

    <section id="materials" class="bottom-grid">
      <article class="info-card">
        <h2>Materials and support</h2>
        <ul class="stack-list">
          <li v-for="resource in courseMeta.resources" :key="resource">{{ resource }}</li>
        </ul>
      </article>

      <article class="info-card instructor-card">
        <h2>Meet your instructor</h2>
        <p class="instructor-name">{{ courseMeta.instructor }}</p>
        <p class="instructor-bio">{{ courseMeta.instructorBio }}</p>
      </article>
    </section>

    <section class="reviews-card">
      <div class="section-header">
        <div>
          <p class="eyebrow">Learner Reviews</p>
          <h2>Course rating</h2>
        </div>
        <span class="curriculum-summary">{{ ratingSummaryLabel }}</span>
      </div>

      <form v-if="canReview" class="review-form" @submit.prevent="submitReview">
        <label>
          <span>Your rating</span>
          <select v-model.number="reviewForm.rating">
            <option :value="5">5 - Excellent</option>
            <option :value="4">4 - Good</option>
            <option :value="3">3 - Okay</option>
            <option :value="2">2 - Needs work</option>
            <option :value="1">1 - Poor</option>
          </select>
        </label>
        <label>
          <span>Your review</span>
          <textarea v-model="reviewForm.comment" rows="3" maxlength="1200" placeholder="Share your learning experience with this course."></textarea>
        </label>
        <button type="submit" class="primary-btn" :disabled="isReviewSubmitting">
          {{ isReviewSubmitting ? "Saving..." : "Save Review" }}
        </button>
      </form>

      <p v-else class="review-note">
        Enrolled learners can leave a rating after accessing the course.
      </p>

      <div v-if="course.reviews?.length" class="review-list">
        <article v-for="review in course.reviews" :key="review._id" class="review-item">
          <div>
            <strong>{{ review.userName }}</strong>
            <span>{{ review.rating }} / 5</span>
          </div>
          <p>{{ review.comment || "No written comment." }}</p>
        </article>
      </div>
      <div v-else class="review-note">No reviews yet.</div>
    </section>
  </div>

  <div v-else class="loading-state">
    <h2>Loading course details...</h2>
  </div>
</template>

<script>
import api from "../api/axios";
import { authState } from "../stores/auth";

const defaultMeta = {
  category: "Japanese Learning",
  level: "Beginner friendly",
  duration: "18 hours",
  lessonCount: 10,
  materialCount: 6,
  instructor: "Kotoba Teaching Team",
  instructorBio:
    "A teaching team focused on practical Japanese for daily communication, exam prep, and confident study habits.",
  outcomes: [
    "Build a stronger foundation in vocabulary and grammar.",
    "Learn through clear lesson progression and guided review.",
    "Practice with materials that support self-paced study.",
    "Gain confidence applying the course content in real situations.",
  ],
  includes: [
    { label: "Video lessons", value: "10" },
    { label: "Downloadable files", value: "6" },
    { label: "Practice activities", value: "8" },
    { label: "Self-paced access", value: "Full" },
  ],
  modules: [
    {
      title: "Module 1: Foundation",
      duration: "Week 1",
      lessons: ["Core concepts", "Guided practice", "Quick review"],
    },
    {
      title: "Module 2: Applied Skills",
      duration: "Week 2",
      lessons: ["Listening practice", "Speaking drills", "Checkpoint quiz"],
    },
    {
      title: "Module 3: Reinforcement",
      duration: "Week 3",
      lessons: ["Scenario practice", "Revision worksheet", "Final reflection"],
    },
  ],
  resources: [
    "Lesson worksheets",
    "Vocabulary tracker",
    "Study checklist",
    "Downloadable review notes",
  ],
};

export default {
  name: "CourseDetail",
  data() {
    return {
      authState,
      course: null,
      myOrders: [],
      learningCourses: [],
      isStatusLoading: false,
      isReviewSubmitting: false,
      reviewForm: {
        rating: 5,
        comment: "",
      },
    };
  },
  computed: {
    user() {
      return this.authState.user;
    },
    currentOrder() {
      if (!this.course?._id) return null;

      return this.myOrders.find((order) => {
        const courseId = order.courseId?._id || order.courseId;
        return courseId?.toString() === this.course._id.toString();
      });
    },
    learningCourse() {
      if (!this.course?._id) return null;
      return this.learningCourses.find((item) => item.id?.toString() === this.course._id.toString());
    },
    courseAccessState() {
      if (this.isStatusLoading) return "loading";
      if (!this.user) return "guest";
      if (this.user.role === "admin") return "admin";
      if (this.learningCourse || this.currentOrder?.status === "paid") return "enrolled";
      if (this.currentOrder?.status === "pending") return "pending";
      if (this.currentOrder?.status === "cancelled") return "cancelled";
      if (this.currentOrder?.status === "refunded") return "refunded";
      return "available";
    },
    courseAccessLabel() {
      const labels = {
        loading: "Checking your access",
        guest: "Ready to enroll",
        admin: "Admin account",
        enrolled: "You are enrolled",
        pending: "Payment pending",
        cancelled: "Order cancelled",
        refunded: "Order refunded",
        available: "Ready to enroll",
      };
      return labels[this.courseAccessState];
    },
    courseAccessCopy() {
      const copy = {
        loading: "We are checking your learning and payment status.",
        guest: "Log in to submit a payment request for this course.",
        admin: "Admins can review and edit this course from the admin course manager.",
        enrolled: "This course is already available in your learning hub.",
        pending: "Your payment request is waiting for admin confirmation.",
        cancelled: "Your previous order was cancelled. You can submit a new payment request.",
        refunded: "This order was refunded. Contact support or submit a new request if needed.",
        available: "Submit payment details and wait for admin confirmation.",
      };
      return copy[this.courseAccessState];
    },
    primaryActionLabel() {
      const labels = {
        loading: "Checking...",
        guest: "Login to Enroll",
        admin: "Manage Courses",
        enrolled: "Continue Learning",
        pending: "View My Orders",
        cancelled: "Start Enrollment Again",
        refunded: "Start Enrollment Again",
        available: "Start Enrollment",
      };
      return labels[this.courseAccessState];
    },
    courseMeta() {
      if (!this.course) return defaultMeta;

      const lessonCount =
        this.course.modules?.reduce((total, module) => total + (module.lessons?.length || 0), 0) || 0;
      const resourceNames = this.course.materials?.map((item) => item.name).filter(Boolean) || [];
      const includeItems = [
        { label: "Video lessons", value: String(lessonCount || defaultMeta.lessonCount) },
        {
          label: "Downloadable files",
          value: String(this.course.materials?.length || defaultMeta.materialCount),
        },
        { label: "Practice activities", value: String(Math.max(lessonCount - 1, 1)) },
        { label: "Self-paced access", value: "Full" },
      ];

      return {
        ...defaultMeta,
        category: /grammar/i.test(this.course.title)
          ? "Grammar Course"
          : /kanji/i.test(this.course.title)
            ? "Kanji Course"
            : "Conversation Course",
        level: this.course.level || defaultMeta.level,
        duration: this.course.duration || defaultMeta.duration,
        lessonCount: lessonCount || defaultMeta.lessonCount,
        materialCount: this.course.materials?.length || defaultMeta.materialCount,
        instructor: this.course.instructor || defaultMeta.instructor,
        instructorBio: this.course.instructor
          ? `${this.course.instructor} leads this course with a structured, self-paced learning path focused on clear progress and practical study outcomes.`
          : defaultMeta.instructorBio,
        includes: includeItems,
        modules:
          this.course.modules?.map((module, index) => ({
            title: module.title,
            duration: `Module ${index + 1}`,
            lessons: (module.lessons || []).map((lesson) => lesson.title),
          })) || defaultMeta.modules,
        resources: resourceNames.length ? resourceNames : defaultMeta.resources,
      };
    },
    canReview() {
      return Boolean(this.user && this.user.role !== "admin" && this.learningCourse);
    },
    ratingSummaryLabel() {
      const summary = this.course?.ratingSummary || {};
      return summary.reviewCount
        ? `${summary.averageRating} / 5 from ${summary.reviewCount} review${summary.reviewCount === 1 ? "" : "s"}`
        : "No ratings yet";
    },
  },
  async created() {
    const id = this.$route.params.id;
    try {
      const res = await api.get(`/courses/${id}`);
      this.course = res.data;
      await this.loadAccessStatus();
      this.prefillOwnReview();
    } catch (err) {
      console.error("Error loading course detail:", err);
    }
  },
  methods: {
    async loadAccessStatus() {
      if (!this.user || this.user.role === "admin") {
        return;
      }

      try {
        this.isStatusLoading = true;
        const [ordersRes, learningRes] = await Promise.all([
          api.get("/orders/me"),
          api.get("/users/me/learning"),
        ]);
        this.myOrders = ordersRes.data.orders || [];
        this.learningCourses = learningRes.data.courses || [];
      } catch (error) {
        console.error("Error loading course access status:", error);
        this.myOrders = [];
        this.learningCourses = [];
      } finally {
        this.isStatusLoading = false;
      }
    },
    prefillOwnReview() {
      if (!this.user || !this.course?.reviews?.length) {
        return;
      }

      const ownReview = this.course.reviews.find((review) => review.userName === this.user.name || review.userName === this.user.email);
      if (ownReview) {
        this.reviewForm = {
          rating: ownReview.rating,
          comment: ownReview.comment || "",
        };
      }
    },
    async submitReview() {
      if (!this.course?._id || !this.canReview) {
        return;
      }

      try {
        this.isReviewSubmitting = true;
        const res = await api.post(`/courses/${this.course._id}/reviews`, this.reviewForm);
        this.course = {
          ...this.course,
          ratingSummary: res.data.ratingSummary,
          reviews: res.data.reviews,
        };
      } catch (error) {
        console.error("Error saving review:", error);
        alert(error.response?.data?.message || "Unable to save review.");
      } finally {
        this.isReviewSubmitting = false;
      }
    },
    handlePrimaryAction() {
      if (this.courseAccessState === "guest") {
        return this.$router.push("/login");
      }

      if (this.courseAccessState === "admin") {
        return this.$router.push("/admin/courses");
      }

      if (this.courseAccessState === "enrolled") {
        const lessonId = this.learningCourse?.nextLessonId || this.learningCourse?.currentLessonId;
        return this.$router.push(
          lessonId ? `/learning/${this.course._id}/lessons/${lessonId}` : `/learning/${this.course._id}`
        );
      }

      if (this.courseAccessState === "pending") {
        return this.$router.push("/my-orders");
      }

      if (this.courseAccessState === "loading") {
        return;
      }

      return this.goPayment();
    },
    goPayment() {
      this.$router.push(`/payment/${this.course._id}`);
    },
  },
};
</script>

<style scoped>
.course-detail-page {
  min-height: 100vh;
  padding: 40px 24px 80px;
  background:
    radial-gradient(circle at top left, rgba(255, 125, 184, 0.16), transparent 26%),
    linear-gradient(180deg, #fff6fb 0%, #fff2f7 100%);
}

.hero-shell,
.info-grid,
.curriculum-card,
.bottom-grid,
.reviews-card {
  max-width: 1180px;
  margin: 0 auto;
}

.hero-shell {
  display: grid;
  grid-template-columns: 1.15fr 0.85fr;
  gap: 24px;
  margin-bottom: 24px;
}

.hero-copy,
.purchase-card,
.info-card,
.curriculum-card,
.reviews-card {
  background: rgba(255, 255, 255, 0.94);
  border: 1px solid rgba(255, 116, 177, 0.14);
  border-radius: 28px;
  box-shadow: 0 20px 48px rgba(167, 54, 110, 0.08);
}

.hero-copy {
  padding: 32px;
}

.back-link {
  display: inline-block;
  margin-bottom: 18px;
  color: #a32463;
  font-weight: 700;
}

.eyebrow {
  margin: 0 0 10px;
  text-transform: uppercase;
  letter-spacing: 0.18em;
  font-size: 12px;
  color: #ca4e87;
  font-weight: 700;
}

.hero-copy h1 {
  margin: 0;
  font-size: clamp(2.2rem, 4vw, 3.5rem);
  line-height: 1.02;
  color: #551a39;
}

.description {
  margin: 16px 0 18px;
  font-size: 17px;
  line-height: 1.75;
  color: #6d5662;
  max-width: 720px;
}

.meta-row {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 24px;
}

.meta-row span {
  padding: 8px 12px;
  border-radius: 999px;
  background: #fff0f7;
  color: #8e5b72;
  font-size: 14px;
  font-weight: 600;
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.primary-btn,
.secondary-btn {
  min-height: 48px;
  padding: 0 20px;
  box-sizing: border-box;
  border: none;
  border-radius: 999px;
  font-weight: 700;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.primary-btn {
  color: white;
  background: linear-gradient(135deg, #ff4da6, #ff87c0);
}

.secondary-btn {
  color: #a32463;
  background: #fff0f7;
}

.purchase-card {
  overflow: hidden;
}

.course-image {
  width: 100%;
  height: 280px;
  object-fit: cover;
  background: #fde8f2;
}

.purchase-body {
  padding: 24px;
}

.price {
  margin: 0 0 18px;
  color: #c92f79;
  font-size: 32px;
  font-weight: 800;
}

.purchase-status {
  margin-bottom: 16px;
  border: 1px solid #f4dce9;
  border-radius: 18px;
  padding: 14px;
  display: grid;
  gap: 6px;
  background: #fff8fb;
}

.purchase-status strong {
  color: #4f1d35;
}

.purchase-status span {
  color: #6d5662;
  line-height: 1.5;
}

.purchase-status.pending {
  background: #fff8dd;
  border-color: #f5dd96;
}

.purchase-status.enrolled {
  background: #eaf8ef;
  border-color: #bfe8cc;
}

.purchase-status.admin {
  background: #fff0f7;
  border-color: #efc5dd;
}

.purchase-status.cancelled,
.purchase-status.refunded {
  background: #fff0f4;
  border-color: #f3c5d3;
}

.primary-btn.muted {
  background: #fff0f7;
  color: #a32463;
}

.full-width {
  width: 100%;
  box-sizing: border-box;
}

.includes-list {
  margin: 20px 0 0;
  padding-left: 18px;
  color: #6d5662;
  display: grid;
  gap: 10px;
}

.info-grid,
.bottom-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
  margin-bottom: 24px;
}

.info-card {
  padding: 28px;
}

.info-card h2,
.curriculum-card h2 {
  margin: 0 0 18px;
  color: #4f1d35;
  font-size: 28px;
}

.bullet-grid {
  display: grid;
  gap: 12px;
}

.bullet-item {
  display: grid;
  grid-template-columns: 28px 1fr;
  gap: 12px;
  align-items: start;
}

.bullet-icon {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: #fff0f7;
  color: #c92f79;
  font-weight: 800;
}

.bullet-item p {
  margin: 0;
  color: #6d5662;
  line-height: 1.7;
}

.feature-list {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.feature-item {
  background: #fff8fb;
  border: 1px solid #f4dce9;
  border-radius: 18px;
  padding: 18px;
  display: grid;
  gap: 8px;
}

.feature-item strong {
  color: #5f213f;
  font-size: 24px;
}

.feature-item span {
  color: #8a6878;
}

.curriculum-card {
  padding: 30px;
  margin-bottom: 24px;
}

.reviews-card {
  padding: 30px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  align-items: end;
  margin-bottom: 22px;
}

.curriculum-summary {
  color: #8a6878;
  font-weight: 700;
}

.module-list {
  display: grid;
  gap: 16px;
}

.module-item {
  border: 1px solid #f4dce9;
  border-radius: 22px;
  padding: 22px;
  background: #fffafd;
}

.module-heading {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  align-items: start;
  margin-bottom: 14px;
}

.module-heading h3 {
  margin: 0 0 6px;
  color: #4f1d35;
  font-size: 21px;
}

.module-heading p,
.module-heading span {
  color: #8a6878;
  margin: 0;
}

.lesson-preview {
  margin: 0;
  padding-left: 18px;
  color: #6d5662;
  display: grid;
  gap: 8px;
}

.stack-list {
  margin: 0;
  padding-left: 18px;
  color: #6d5662;
  display: grid;
  gap: 10px;
}

.instructor-name {
  margin: 0 0 10px;
  font-size: 22px;
  font-weight: 800;
  color: #5a2140;
}

.instructor-bio {
  margin: 0;
  line-height: 1.8;
  color: #6d5662;
}

.review-form {
  display: grid;
  grid-template-columns: 220px 1fr auto;
  gap: 14px;
  align-items: end;
  padding: 18px;
  border-radius: 20px;
  background: #fffafd;
  border: 1px solid #f4dce9;
  margin-bottom: 18px;
}

.review-form label {
  display: grid;
  gap: 8px;
  color: #6d5662;
  font-weight: 700;
  font-size: 13px;
}

.review-form select,
.review-form textarea {
  border: 1px solid #f1cfe0;
  border-radius: 14px;
  padding: 12px;
  background: white;
  color: #4f1d35;
  font: inherit;
}

.review-form textarea {
  resize: vertical;
}

.review-list {
  display: grid;
  gap: 12px;
}

.review-item {
  padding: 18px;
  border-radius: 18px;
  background: #fffafd;
  border: 1px solid #f4dce9;
}

.review-item div {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  color: #4f1d35;
}

.review-item span {
  color: #a32463;
  font-weight: 800;
}

.review-item p,
.review-note {
  margin: 10px 0 0;
  color: #6d5662;
  line-height: 1.7;
}

.loading-state {
  min-height: 70vh;
  display: grid;
  place-items: center;
  text-align: center;
  background: #fff4f8;
}

@media (max-width: 980px) {
  .hero-shell,
  .info-grid,
  .bottom-grid,
  .review-form {
    grid-template-columns: 1fr;
  }

  .feature-list {
    grid-template-columns: 1fr;
  }

  .section-header {
    align-items: start;
    flex-direction: column;
  }
}
</style>

