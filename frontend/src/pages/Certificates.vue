<template>
  <div class="certificates-page">
    <section class="cert-hero">
      <div class="hero-copy">
        <p class="eyebrow">Certificates</p>
        <h1>Track milestones and celebrate completed courses</h1>
        <p>
          Keep a simple record of what you have finished, what is almost ready to unlock,
          and which course should be your next certification target.
        </p>
      </div>

      <div class="hero-badge">
        <span>Unlocked</span>
        <strong>{{ completedCourses.length }}</strong>
        <small>certificate{{ completedCourses.length === 1 ? "" : "s" }}</small>
      </div>
    </section>

    <section class="cert-grid">
      <article class="panel unlocked-panel">
        <div class="panel-head">
          <div>
            <p class="eyebrow">Completed</p>
            <h2>Available certificates</h2>
          </div>
          <router-link to="/my-learning" class="text-link">Back to learning</router-link>
        </div>

        <div v-if="completedCourses.length" class="certificate-list">
          <div
            v-for="course in completedCourses"
            :key="course.id"
            class="certificate-card unlocked"
          >
            <div>
              <span class="status complete">Unlocked</span>
              <h3>{{ course.title }}</h3>
              <p>{{ course.subtitle }}</p>
              <small class="completion-note">
                Completed {{ course.completedLessons }}/{{ course.totalLessons }} lessons
              </small>
            </div>
            <div class="cert-actions">
              <button type="button" class="ghost-btn" @click="previewCertificate(course)">
                Preview
              </button>
              <button type="button" class="primary-btn" @click="downloadCertificate(course)">
                Download
              </button>
            </div>
          </div>
        </div>

        <div v-else class="empty-state">
          <h3>No certificates unlocked yet</h3>
          <p>Complete every lesson in a course to unlock its certificate here.</p>
          <router-link to="/my-learning" class="primary-btn">Go to My Learning</router-link>
        </div>
      </article>

      <aside class="side-stack">
        <article class="panel locked-panel">
          <p class="eyebrow">Almost there</p>
          <h2>Next certificate target</h2>
          <div v-if="nextCourse" class="locked-card">
            <span class="status progress">In Progress</span>
            <h3>{{ nextCourse.title }}</h3>
            <p>{{ nextCourse.completedLessons }}/{{ nextCourse.totalLessons }} lessons completed</p>
            <div class="progress-bar">
              <span :style="{ width: `${nextCourse.progressPercent}%` }"></span>
            </div>
            <router-link :to="`/learning/${nextCourse.id}`" class="primary-btn">
              Continue Course
            </router-link>
          </div>
          <div v-else class="locked-card complete-state">
            <span class="status complete">All Unlocked</span>
            <h3>Every enrolled course is complete</h3>
            <p>Your available certificates are ready in the completed section.</p>
          </div>
        </article>

        <article class="panel note-panel">
          <p class="eyebrow">Why it matters</p>
          <h2>Showcase learning progress</h2>
          <ul>
            <li>Use certificates to highlight completed tracks in your portfolio.</li>
            <li>Keep learners motivated with visible completion milestones.</li>
            <li>Prepare for a future backend connection without redesigning the UI.</li>
          </ul>
        </article>
      </aside>
    </section>

    <transition name="modal-fade">
      <div v-if="selectedCertificate" class="modal-overlay" @click.self="selectedCertificate = null">
        <article class="certificate-preview">
          <div class="certificate-paper" :id="certificateDomId">
            <p class="cert-kicker">Certificate of Completion</p>
            <h2>{{ selectedCertificate.title }}</h2>
            <p class="cert-awarded">Awarded to</p>
            <h3>{{ learnerName }}</h3>
            <p>
              For completing {{ selectedCertificate.completedLessons }}/{{ selectedCertificate.totalLessons }}
              lessons in this Japanese learning course.
            </p>
            <div class="cert-meta">
              <span>Issued {{ formatDate(selectedCertificate.completedAt || selectedCertificate.certificate?.issuedAt) }}</span>
              <span>{{ selectedCertificate.certificate?.id || certificateId(selectedCertificate) }}</span>
            </div>
          </div>
          <div class="modal-actions">
            <button type="button" class="ghost-btn" @click="selectedCertificate = null">Close</button>
            <button type="button" class="primary-btn" @click="downloadCertificate(selectedCertificate)">Download HTML</button>
            <button type="button" class="primary-btn" @click="printCertificate">Print</button>
          </div>
        </article>
      </div>
    </transition>
  </div>
</template>

<script>
import api from "../api/axios";
import { authState } from "../stores/auth";

export default {
  name: "Certificates",
  data() {
    return {
      authState,
      courses: [],
      isLoading: true,
      selectedCertificate: null,
      certificateDomId: "certificate-preview-paper",
    };
  },
  async created() {
    await this.loadCertificates();
  },
  computed: {
    completedCourses() {
      return this.courses.filter((course) => course.progressPercent === 100);
    },
    nextCourse() {
      return this.courses
        .filter((course) => course.progressPercent < 100)
        .sort((a, b) => b.progressPercent - a.progressPercent)[0] || null;
    },
    learnerName() {
      return this.authState.user?.name || this.authState.user?.email || "Learner";
    },
  },
  methods: {
    async loadCertificates() {
      try {
        this.isLoading = true;
        const res = await api.get("/users/me/learning");
        this.courses = res.data.courses || [];
      } catch (error) {
        console.error("Error loading certificates:", error);
        this.courses = [];
      } finally {
        this.isLoading = false;
      }
    },
    previewCertificate(course) {
      this.selectedCertificate = course;
    },
    downloadCertificate(course) {
      const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8">
  <title>${course.title} Certificate</title>
  <style>
    body { font-family: Arial, sans-serif; background: #fff7fb; padding: 40px; color: #4f1d35; }
    .certificate { max-width: 900px; margin: 0 auto; border: 8px solid #f2b8d2; padding: 60px; text-align: center; background: white; }
    .kicker { text-transform: uppercase; letter-spacing: 4px; color: #c92f79; font-weight: 700; }
    h1 { font-size: 44px; margin: 20px 0; }
    h2 { font-size: 34px; margin: 10px 0 20px; }
    p { font-size: 18px; line-height: 1.7; }
    .meta { display: flex; justify-content: space-between; gap: 20px; margin-top: 40px; color: #7b6370; }
  </style>
</head>
<body>
  <main class="certificate">
    <p class="kicker">Certificate of Completion</p>
    <h1>${course.title}</h1>
    <p>Awarded to</p>
    <h2>${this.learnerName}</h2>
    <p>For completing ${course.completedLessons}/${course.totalLessons} lessons in this Japanese learning course.</p>
    <div class="meta">
      <span>Issued ${this.formatDate(course.completedAt || course.certificate?.issuedAt)}</span>
      <span>${course.certificate?.id || this.certificateId(course)}</span>
    </div>
  </main>
</body>
</html>`;
      const blob = new Blob([html], { type: "text/html" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${course.title.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}-certificate.html`;
      link.click();
      URL.revokeObjectURL(url);
    },
    printCertificate() {
      window.print();
    },
    formatDate(value) {
      if (!value) return "Not recorded";
      return new Date(value).toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    },
    certificateId(course) {
      return `CERT-${String(course.id || "").slice(-6).toUpperCase()}`;
    },
  },
};
</script>

<style scoped>
.certificates-page {
  min-height: 100vh;
  padding: 44px 24px 80px;
  background:
    radial-gradient(circle at top right, rgba(255, 196, 214, 0.34), transparent 26%),
    linear-gradient(180deg, #fff8fb 0%, #fff1f7 100%);
}

.cert-hero,
.cert-grid {
  max-width: 1180px;
  margin: 0 auto;
}

.cert-hero {
  display: grid;
  grid-template-columns: 1.15fr 0.85fr;
  gap: 24px;
  margin-bottom: 28px;
}

.hero-copy,
.hero-badge,
.panel {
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
.certificate-card h3,
.locked-card h3 {
  margin: 0;
  color: #4f1d35;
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

.hero-badge {
  padding: 28px;
  display: grid;
  align-content: center;
  justify-items: start;
  gap: 8px;
}

.hero-badge span,
.hero-badge small,
.certificate-card p,
.locked-card p,
.note-panel li {
  color: #6f5965;
}

.completion-note {
  display: block;
  margin-top: 12px;
  color: #8a6b79;
}

.hero-badge strong {
  color: #7c1b4f;
  font-size: 64px;
  line-height: 1;
}

.cert-grid {
  display: grid;
  grid-template-columns: 1.1fr 0.9fr;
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

.certificate-list,
.side-stack {
  display: grid;
  gap: 16px;
}

.certificate-card,
.locked-card {
  border-radius: 24px;
  background: #fffafd;
  border: 1px solid #f2dbe6;
  padding: 20px;
}

.certificate-card {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 18px;
  align-items: center;
}

.certificate-card p,
.locked-card p {
  margin: 12px 0 0;
  line-height: 1.7;
}

.status {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 34px;
  padding: 0 12px;
  border-radius: 999px;
  font-weight: 700;
  font-size: 13px;
}

.status.complete {
  background: #dff5e7;
  color: #1f7a49;
}

.status.progress {
  background: #fff0c4;
  color: #8a5d00;
}

.cert-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.primary-btn,
.ghost-btn {
  min-height: 44px;
  padding: 0 16px;
  border-radius: 999px;
  font-weight: 700;
  border: none;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.primary-btn {
  color: white;
  background: linear-gradient(135deg, #ff4da6, #ff86c5);
}

.ghost-btn {
  background: #fff0f7;
  color: #a32463;
}

.locked-card {
  display: grid;
  gap: 14px;
}

.complete-state {
  align-content: start;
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
}

.note-panel ul {
  margin: 16px 0 0;
  padding-left: 18px;
  display: grid;
  gap: 12px;
  line-height: 1.7;
}

.empty-state {
  border-radius: 24px;
  background: #fffafd;
  border: 1px solid #f2dbe6;
  padding: 24px;
  display: grid;
  gap: 14px;
}

.empty-state h3 {
  margin: 0;
  color: #4f1d35;
}

.empty-state p {
  margin: 0;
  color: #6f5965;
  line-height: 1.7;
}

.modal-overlay {
  position: fixed;
  inset: 0;
  z-index: 100;
  padding: 24px;
  display: grid;
  place-items: center;
  background: rgba(72, 19, 46, 0.38);
}

.certificate-preview {
  width: min(100%, 900px);
  display: grid;
  gap: 14px;
}

.certificate-paper {
  min-height: 520px;
  padding: 54px;
  display: grid;
  align-content: center;
  gap: 16px;
  text-align: center;
  background: white;
  border: 8px solid #f2b8d2;
  box-shadow: 0 24px 70px rgba(72, 19, 46, 0.22);
}

.cert-kicker,
.cert-awarded {
  margin: 0;
  text-transform: uppercase;
  letter-spacing: 0.22em;
  color: #c92f79;
  font-weight: 800;
}

.certificate-paper h2 {
  margin: 0;
  color: #4f1d35;
  font-size: clamp(2rem, 5vw, 3.5rem);
}

.certificate-paper h3 {
  margin: 0;
  color: #7c1b4f;
  font-size: clamp(1.8rem, 4vw, 3rem);
}

.certificate-paper p {
  margin: 0;
  color: #6f5965;
  line-height: 1.8;
}

.cert-meta {
  margin-top: 22px;
  display: flex;
  justify-content: space-between;
  gap: 18px;
  color: #8a6b79;
  font-weight: 700;
}

.modal-actions {
  justify-self: end;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  padding: 12px;
  border-radius: 18px;
  background: white;
}

.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: opacity 180ms ease;
}

.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
}

@media print {
  body * {
    visibility: hidden;
  }

  .certificate-paper,
  .certificate-paper * {
    visibility: visible;
  }

  .certificate-paper {
    position: fixed;
    inset: 24px;
    box-shadow: none;
  }
}

@media (max-width: 980px) {
  .cert-hero,
  .cert-grid,
  .certificate-card {
    grid-template-columns: 1fr;
  }

  .panel-head {
    flex-direction: column;
    align-items: start;
  }
}
</style>
