<template>
  <div class="home-page">
    <section class="hero-section">
      <div class="hero-copy">
        <p class="eyebrow">Kotoba Learning</p>
        <h1>Learn Japanese with a path that feels clear, practical, and motivating</h1>
        <p class="hero-description">
          Build conversation confidence, strengthen grammar, and stay consistent with
          structured lessons designed for self-paced learners.
        </p>

        <div class="hero-actions">
          <router-link to="/courses" class="primary-btn">Browse Courses</router-link>
          <router-link to="/my-learning" class="secondary-btn">Open My Learning</router-link>
        </div>

        <div class="hero-highlights">
          <div class="highlight-chip">Speaking focused</div>
          <div class="highlight-chip">JLPT support</div>
          <div class="highlight-chip">Self-paced study</div>
        </div>
      </div>

      <div class="hero-panel">
        <div class="panel-card">
          <span>Learning tracks</span>
          <strong>3 focused paths</strong>
          <p>Conversation, grammar, and kanji courses built for steady progress.</p>
        </div>
        <div class="panel-card">
          <span>Student flow</span>
          <strong>Catalog to lesson player</strong>
          <p>Move from discovering a course to studying, tracking progress, and earning certificates.</p>
        </div>
        <div class="panel-card accent">
          <span>Weekly rhythm</span>
          <strong>Plan, learn, review</strong>
          <p>Use planner, progress, and support pages to create a more complete study experience.</p>
        </div>
      </div>
    </section>

    <section class="stats-strip">
      <div class="stat-card">
        <span>Available Courses</span>
        <strong>{{ featuredCourses.length || 3 }}</strong>
      </div>
      <div class="stat-card">
        <span>Study style</span>
        <strong>Self-paced</strong>
      </div>
      <div class="stat-card">
        <span>Best for</span>
        <strong>Daily practice</strong>
      </div>
      <div class="stat-card">
        <span>Learning support</span>
        <strong>Planner + Progress</strong>
      </div>
    </section>

    <section class="featured-section">
      <div class="section-head">
        <div>
          <p class="eyebrow">Featured Courses</p>
          <h2>Choose a course that matches your next goal</h2>
        </div>
        <router-link to="/courses" class="text-link">See full catalog</router-link>
      </div>

      <div v-if="featuredCourses.length" class="featured-grid">
        <article v-for="course in featuredCourses" :key="course._id" class="featured-card">
          <div class="card-image-wrap">
            <img :src="course.image" :alt="course.title" />
            <span class="card-badge">Japanese</span>
          </div>

          <div class="card-body">
            <h3>{{ course.title }}</h3>
            <p class="card-description">{{ course.description }}</p>

            <div class="card-meta">
              <span>Structured lessons</span>
              <span>Self-paced</span>
            </div>

            <div class="card-footer">
              <p class="price">{{ course.price.toLocaleString() }} VND</p>
              <router-link :to="'/courses/' + course._id" class="primary-btn compact">
                View Details
              </router-link>
            </div>
          </div>
        </article>
      </div>

      <div v-else class="loading-panel">
        <h3>Loading featured courses...</h3>
      </div>
    </section>

    <section class="benefits-section">
      <div class="section-head center">
        <div>
          <p class="eyebrow">Why Kotoba Learning</p>
          <h2>A study experience that feels more complete than just a course list</h2>
        </div>
      </div>

      <div class="benefits-grid">
        <article class="benefit-card">
          <strong>Clear learning paths</strong>
          <p>Courses are presented with progression, lesson flow, and practical learning goals.</p>
        </article>
        <article class="benefit-card">
          <strong>Designed for momentum</strong>
          <p>Students can jump back into My Learning, continue lessons, and track progress visually.</p>
        </article>
        <article class="benefit-card">
          <strong>Supportive study tools</strong>
          <p>Planner, certificates, profile, and support pages make the platform feel closer to a real product.</p>
        </article>
        <article class="benefit-card">
          <strong>Practical Japanese focus</strong>
          <p>Speaking, grammar, and kanji topics are framed around usable everyday progress.</p>
        </article>
      </div>
    </section>

    <section class="journey-section">
      <div class="journey-card">
        <div>
          <p class="eyebrow">Learning Journey</p>
          <h2>Start with discovery, continue with progress</h2>
          <p>
            Browse a course, explore the curriculum, complete checkout, and move into
            a guided learning flow with lessons, materials, planner support, and certificates.
          </p>
        </div>
        <div class="journey-steps">
          <span>1. Explore courses</span>
          <span>2. View details</span>
          <span>3. Complete payment</span>
          <span>4. Learn and track progress</span>
        </div>
      </div>
    </section>

    <section class="cta-section">
      <div class="cta-card">
        <p class="eyebrow">Ready to Begin?</p>
        <h2>Take the next step in your Japanese learning journey</h2>
        <p>
          Explore the catalog, choose a course, and continue into a more polished learning flow.
        </p>
        <div class="hero-actions centered-actions">
          <router-link to="/courses" class="primary-btn">Explore Courses</router-link>
          <router-link to="/profile" class="secondary-btn">View Profile</router-link>
        </div>
      </div>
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
      console.error("Error loading featured courses:", error);
    }
  },
};
</script>

<style scoped>
.home-page {
  min-height: 100vh;
  padding: 44px 24px 80px;
  background:
    radial-gradient(circle at top left, rgba(255, 120, 183, 0.16), transparent 24%),
    linear-gradient(180deg, #fff8fb 0%, #fff2f7 100%);
}

.hero-section,
.stats-strip,
.featured-section,
.benefits-section,
.journey-section,
.cta-section {
  max-width: 1180px;
  margin: 0 auto;
}

.hero-section {
  display: grid;
  grid-template-columns: 1.15fr 0.85fr;
  gap: 24px;
  margin-bottom: 26px;
}

.hero-copy,
.panel-card,
.stat-card,
.featured-card,
.benefit-card,
.journey-card,
.cta-card,
.loading-panel {
  background: rgba(255, 255, 255, 0.95);
  border: 1px solid rgba(255, 116, 177, 0.14);
  border-radius: 30px;
  box-shadow: 0 18px 45px rgba(167, 54, 110, 0.08);
}

.hero-copy {
  padding: 34px;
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
.section-head h2,
.journey-card h2,
.cta-card h2,
.featured-card h3,
.benefit-card strong {
  margin: 0;
  color: #4f1d35;
}

.hero-copy h1 {
  font-size: clamp(2.2rem, 4vw, 4rem);
  line-height: 1.02;
}

.hero-description,
.panel-card p,
.card-description,
.benefit-card p,
.journey-card p,
.cta-card p {
  color: #6f5965;
  line-height: 1.8;
}

.hero-description {
  margin: 18px 0 24px;
  max-width: 640px;
  font-size: 16px;
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.primary-btn,
.secondary-btn,
.text-link {
  min-height: 48px;
  padding: 0 18px;
  border-radius: 999px;
  text-decoration: none;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.primary-btn {
  background: linear-gradient(135deg, #ff4da6, #ff86c5);
  color: white;
}

.primary-btn.compact {
  min-height: 44px;
}

.secondary-btn {
  background: #fff0f7;
  color: #a32463;
}

.text-link {
  color: #a32463;
  background: transparent;
  padding: 0;
  min-height: auto;
}

.hero-highlights {
  margin-top: 20px;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.highlight-chip,
.card-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 34px;
  padding: 0 12px;
  border-radius: 999px;
  font-weight: 700;
  font-size: 13px;
}

.highlight-chip {
  background: #fff3f8;
  color: #a32463;
}

.hero-panel {
  display: grid;
  gap: 14px;
}

.panel-card {
  padding: 22px;
}

.panel-card span,
.stat-card span {
  color: #8d6d7d;
  font-size: 13px;
}

.panel-card strong,
.stat-card strong {
  display: block;
  margin-top: 8px;
  color: #7c1b4f;
  font-size: 28px;
}

.panel-card p {
  margin: 10px 0 0;
}

.panel-card.accent {
  background: linear-gradient(135deg, rgba(255, 77, 166, 0.1), rgba(255, 255, 255, 0.95));
}

.stats-strip {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
  margin-bottom: 34px;
}

.stat-card {
  padding: 20px;
}

.featured-section,
.benefits-section,
.journey-section {
  margin-bottom: 34px;
}

.section-head {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  align-items: end;
  margin-bottom: 20px;
}

.section-head.center {
  justify-content: center;
  text-align: center;
}

.featured-grid,
.benefits-grid {
  display: grid;
  gap: 24px;
}

.featured-grid {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.featured-card {
  overflow: hidden;
}

.card-image-wrap {
  position: relative;
  height: 220px;
  background: #fde8f2;
}

.card-image-wrap img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.card-badge {
  position: absolute;
  top: 16px;
  left: 16px;
  background: rgba(255, 255, 255, 0.92);
  color: #a32463;
}

.card-body {
  padding: 22px;
}

.card-description {
  margin: 12px 0 16px;
  min-height: 84px;
}

.card-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  color: #8d6d7d;
  font-size: 13px;
  margin-bottom: 16px;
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
  font-size: 24px;
  font-weight: 800;
}

.loading-panel {
  min-height: 220px;
  display: grid;
  place-items: center;
  text-align: center;
}

.benefits-grid {
  grid-template-columns: repeat(4, minmax(0, 1fr));
}

.benefit-card {
  padding: 24px;
}

.benefit-card strong {
  display: block;
  font-size: 20px;
  margin-bottom: 12px;
}

.benefit-card p,
.journey-card p,
.cta-card p {
  margin: 0;
}

.journey-card,
.cta-card {
  padding: 28px;
}

.journey-card {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 24px;
  align-items: center;
}

.journey-steps {
  display: grid;
  gap: 10px;
}

.journey-steps span {
  padding: 12px 14px;
  border-radius: 16px;
  background: #fff0f7;
  color: #8f275a;
  font-weight: 700;
}

.cta-card {
  text-align: center;
}

.centered-actions {
  justify-content: center;
  margin-top: 20px;
}

@media (max-width: 1080px) {
  .hero-section,
  .featured-grid,
  .benefits-grid,
  .stats-strip,
  .journey-card {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 720px) {
  .section-head {
    flex-direction: column;
    align-items: start;
  }

  .card-footer {
    flex-direction: column;
    align-items: start;
  }
}
</style>
