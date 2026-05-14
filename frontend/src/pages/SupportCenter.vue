<template>
  <div class="support-page">
    <section class="support-hero">
      <div class="hero-copy">
        <p class="eyebrow">Support Center</p>
        <h1>Help learners stay confident when they get stuck</h1>
        <p>
          A polished support page makes the platform feel more complete and gives
          your demo a realistic place for FAQs, contact options, and troubleshooting.
        </p>
      </div>

      <div class="hero-contact">
        <div class="contact-card">
          <span>Email support</span>
          <strong>support@kotoba-learning.com</strong>
        </div>
        <div class="contact-card">
          <span>Response time</span>
          <strong>Within 24 hours</strong>
        </div>
      </div>
    </section>

    <section class="support-grid">
      <article class="panel faq-panel">
        <div class="panel-head">
          <div>
            <p class="eyebrow">FAQ</p>
            <h2>Common learner questions</h2>
          </div>
        </div>

        <div class="faq-list">
          <div v-for="item in faqs" :key="item.question" class="faq-item">
            <h3>{{ item.question }}</h3>
            <p>{{ item.answer }}</p>
          </div>
        </div>
      </article>

      <aside class="side-stack">
        <article class="panel actions-panel">
          <p class="eyebrow">Quick Links</p>
          <h2>Useful places to visit</h2>
          <div class="quick-links">
            <router-link to="/my-learning" class="primary-link">Open My Learning</router-link>
            <router-link to="/planner" class="secondary-link">View Planner</router-link>
            <router-link to="/settings" class="secondary-link">Account Settings</router-link>
          </div>
        </article>

        <article class="panel channels-panel">
          <p class="eyebrow">Channels</p>
          <h2>How learners can reach out</h2>
          <ul>
            <li>Course questions and lesson access issues</li>
            <li>Payment confirmation and enrollment support</li>
            <li>General guidance for study planning and progress tracking</li>
          </ul>
        </article>
      </aside>
    </section>
  </div>
</template>

<script>
const faqs = [
  {
    question: "How do I continue from my last lesson?",
    answer:
      "Open My Learning and choose Continue Learning on the course card to return to your active lesson flow.",
  },
  {
    question: "Where can I find course materials?",
    answer:
      "Materials are shown inside the learning flow, alongside modules, resources, and lesson-specific downloads.",
  },
  {
    question: "What happens after payment?",
    answer:
      "After checkout, the course becomes part of your learning dashboard so you can start or resume lessons.",
  },
  {
    question: "Can I review a completed course again?",
    answer:
      "Yes. Completed courses remain accessible in My Learning so learners can revisit lessons and resources anytime.",
  },
];

export default {
  name: "SupportCenter",
  data() {
    return {
      faqs,
    };
  },
};
</script>

<style scoped>
.support-page {
  min-height: 100vh;
  padding: 44px 24px 80px;
  background:
    radial-gradient(circle at top left, rgba(255, 119, 182, 0.16), transparent 26%),
    linear-gradient(180deg, #fff8fb 0%, #fff3f8 100%);
}

.support-hero,
.support-grid {
  max-width: 1180px;
  margin: 0 auto;
}

.support-hero {
  display: grid;
  grid-template-columns: 1.15fr 0.85fr;
  gap: 24px;
  margin-bottom: 28px;
}

.hero-copy,
.contact-card,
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
.faq-item h3 {
  margin: 0;
  color: #4f1d35;
}

.hero-copy h1 {
  font-size: clamp(2rem, 4vw, 3.2rem);
  line-height: 1.05;
}

.hero-copy p:last-child,
.faq-item p,
.channels-panel li {
  margin: 16px 0 0;
  color: #6f5965;
  line-height: 1.7;
}

.hero-contact {
  display: grid;
  gap: 14px;
}

.contact-card {
  padding: 20px 22px;
  display: grid;
  gap: 8px;
}

.contact-card span {
  color: #8d6d7d;
  font-size: 13px;
}

.contact-card strong {
  color: #7c1b4f;
  font-size: 24px;
}

.support-grid {
  display: grid;
  grid-template-columns: 1.1fr 0.9fr;
  gap: 24px;
}

.panel {
  padding: 28px;
}

.faq-list,
.side-stack,
.quick-links {
  display: grid;
  gap: 16px;
}

.faq-item {
  border-radius: 22px;
  border: 1px solid #f2dbe6;
  background: #fffafd;
  padding: 18px;
}

.faq-item p {
  margin-top: 10px;
}

.primary-link,
.secondary-link {
  min-height: 46px;
  padding: 0 18px;
  border-radius: 999px;
  text-decoration: none;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.primary-link {
  color: white;
  background: linear-gradient(135deg, #ff4da6, #ff86c5);
}

.secondary-link {
  color: #a32463;
  background: #fff0f7;
}

.channels-panel ul {
  margin: 16px 0 0;
  padding-left: 18px;
  display: grid;
  gap: 12px;
  line-height: 1.7;
}

@media (max-width: 980px) {
  .support-hero,
  .support-grid {
    grid-template-columns: 1fr;
  }
}
</style>
