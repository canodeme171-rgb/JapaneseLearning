<template>
  <div class="settings-page">
    <section class="settings-hero">
      <div class="hero-copy reveal-card reveal-card-delay-1">
        <p class="eyebrow">Account Settings</p>
        <h1>Personalize your learning account</h1>
        <p>
          Keep profile details, study preferences, and notification controls in one
          clean place so your learning experience feels more personal and organized.
        </p>
        <div class="hero-chips">
          <span class="hero-chip">Focus-ready</span>
          <span class="hero-chip">Notification control</span>
          <span class="hero-chip">Account security</span>
        </div>
        <div v-if="statusMessage" :class="['status-banner', statusTone]">
          {{ statusMessage }}
        </div>
      </div>

      <div class="hero-summary reveal-card reveal-card-delay-2">
        <div class="summary-card">
          <span>Profile status</span>
          <strong>Active</strong>
          <small>Ready for learning and account updates</small>
        </div>
        <div class="summary-card">
          <span>Notifications</span>
          <strong>{{ settings.emailReminders || settings.weeklyProgressReport ? 'Enabled' : 'Off' }}</strong>
          <small>Reminder and report preferences stay in sync</small>
        </div>
        <div class="summary-card">
          <span>Study mode</span>
          <strong>{{ settings.quietStudyMode ? 'Quiet mode' : 'Self-paced' }}</strong>
          <small>{{ settings.quietStudyMode ? 'Low-distraction learning flow' : 'Flexible independent schedule' }}</small>
        </div>
      </div>
    </section>

    <section class="settings-grid">
      <article class="panel reveal-card reveal-card-delay-2">
        <div class="panel-head">
          <div>
            <p class="eyebrow">Profile Details</p>
            <h2>Basic information</h2>
          </div>
        </div>

        <div class="form-grid">
          <label class="field">
            <span>Display name</span>
            <input :value="user?.name || 'Student'" type="text" readonly />
          </label>
          <label class="field">
            <span>Email address</span>
            <input :value="user?.email || 'student@example.com'" type="email" readonly />
          </label>
          <label class="field">
            <span>Role</span>
            <input :value="userRoleLabel" type="text" readonly />
          </label>
          <label class="field">
            <span>Learning goal</span>
            <input v-model="settings.learningGoal" type="text" placeholder="Set your learning focus" />
          </label>
        </div>
      </article>

      <article class="panel reveal-card reveal-card-delay-3">
        <div class="panel-head panel-head-inline">
          <div>
            <p class="eyebrow">Preferences</p>
            <h2>Study settings</h2>
          </div>
          <button
            type="button"
            class="primary-btn"
            :disabled="isSavingSettings || isLoading"
            @click="saveSettings"
          >
            {{ isSavingSettings ? 'Saving...' : 'Save settings' }}
          </button>
        </div>

        <div class="preferences-list">
          <button
            type="button"
            class="preference-row"
            @click="toggleSetting('emailReminders')"
            :disabled="isLoading"
          >
            <div class="preference-copy">
              <h3>Email reminders</h3>
              <p>Receive a short reminder before your planned study sessions.</p>
            </div>
            <span :class="['toggle', settings.emailReminders ? 'on' : 'off']">
              <span class="toggle-track">
                <span class="toggle-thumb"></span>
              </span>
              <span class="toggle-label">{{ settings.emailReminders ? 'On' : 'Off' }}</span>
            </span>
          </button>

          <button
            type="button"
            class="preference-row"
            @click="toggleSetting('weeklyProgressReport')"
            :disabled="isLoading"
          >
            <div class="preference-copy">
              <h3>Weekly progress report</h3>
              <p>Get a compact summary of completed lessons and next steps.</p>
            </div>
            <span :class="['toggle', settings.weeklyProgressReport ? 'on' : 'off']">
              <span class="toggle-track">
                <span class="toggle-thumb"></span>
              </span>
              <span class="toggle-label">{{ settings.weeklyProgressReport ? 'On' : 'Off' }}</span>
            </span>
          </button>

          <button
            type="button"
            class="preference-row"
            @click="toggleSetting('quietStudyMode')"
            :disabled="isLoading"
          >
            <div class="preference-copy">
              <h3>Quiet study mode</h3>
              <p>Reduce distractions and prioritize lesson content over prompts.</p>
            </div>
            <span :class="['toggle', settings.quietStudyMode ? 'on' : 'off']">
              <span class="toggle-track">
                <span class="toggle-thumb"></span>
              </span>
              <span class="toggle-label">{{ settings.quietStudyMode ? 'On' : 'Off' }}</span>
            </span>
          </button>
        </div>
      </article>

      <article class="panel reveal-card reveal-card-delay-4">
        <div class="panel-head">
          <div>
            <p class="eyebrow">Security</p>
            <h2>Account safety</h2>
          </div>
        </div>

        <div class="security-list single-column">
          <form class="security-card" @submit.prevent="changePassword">
            <strong>Password</strong>
            <p>Update your password to keep your account secure.</p>

            <div class="password-grid">
              <label class="field">
                <span>Current password</span>
                <input v-model="passwordForm.currentPassword" type="password" placeholder="Enter current password" />
              </label>
              <label class="field">
                <span>New password</span>
                <input v-model="passwordForm.newPassword" type="password" placeholder="Enter new password" />
              </label>
              <label class="field password-full-width">
                <span>Confirm new password</span>
                <input v-model="passwordForm.confirmPassword" type="password" placeholder="Confirm new password" />
              </label>
            </div>

            <button type="submit" class="ghost-btn" :disabled="isChangingPassword">
              {{ isChangingPassword ? 'Updating...' : 'Change Password' }}
            </button>
          </form>

          <div class="security-card">
            <strong>Sign-in devices</strong>
            <p>This session is currently active on your browser. Additional device history can be added later.</p>
            <button type="button" class="ghost-btn" disabled>Current Session Active</button>
          </div>
        </div>
      </article>
    </section>
  </div>
</template>

<script>
import api from "../api/axios";
import { authState } from "../stores/auth";

const defaultSettings = () => ({
  learningGoal: "Improve speaking confidence",
  emailReminders: true,
  weeklyProgressReport: true,
  quietStudyMode: false,
});

export default {
  name: "Settings",
  data() {
    return {
      authState,
      isLoading: false,
      isSavingSettings: false,
      isChangingPassword: false,
      statusMessage: "",
      statusTone: "success",
      settings: defaultSettings(),
      passwordForm: {
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      },
    };
  },
  computed: {
    user() {
      return this.authState.user;
    },
    userRoleLabel() {
      return this.user?.role === "admin" ? "Administrator" : "Student";
    },
  },
  async mounted() {
    await this.loadSettings();
  },
  methods: {
    async loadSettings() {
      this.isLoading = true;
      try {
        const { data } = await api.get("/users/me/settings");
        this.settings = {
          ...defaultSettings(),
          ...(data.preferences || {}),
        };
      } catch (error) {
        this.showStatus(
          error.response?.data?.message || "Could not load account settings",
          "error"
        );
      } finally {
        this.isLoading = false;
      }
    },
    toggleSetting(key) {
      this.settings[key] = !this.settings[key];
    },
    async saveSettings() {
      this.isSavingSettings = true;
      try {
        const payload = {
          learningGoal: this.settings.learningGoal,
          emailReminders: this.settings.emailReminders,
          weeklyProgressReport: this.settings.weeklyProgressReport,
          quietStudyMode: this.settings.quietStudyMode,
        };

        const { data } = await api.put("/users/me/settings", payload);
        this.settings = {
          ...defaultSettings(),
          ...(data.preferences || {}),
        };
        this.showStatus(data.message || "Settings saved successfully", "success");
      } catch (error) {
        this.showStatus(
          error.response?.data?.message || "Could not save settings",
          "error"
        );
      } finally {
        this.isSavingSettings = false;
      }
    },
    async changePassword() {
      this.isChangingPassword = true;
      try {
        const { data } = await api.put("/users/me/password", this.passwordForm);
        this.passwordForm = {
          currentPassword: "",
          newPassword: "",
          confirmPassword: "",
        };
        this.showStatus(data.message || "Password changed successfully", "success");
      } catch (error) {
        this.showStatus(
          error.response?.data?.message || "Could not change password",
          "error"
        );
      } finally {
        this.isChangingPassword = false;
      }
    },
    showStatus(message, tone = "success") {
      this.statusMessage = message;
      this.statusTone = tone;
      clearTimeout(this.statusTimer);
      this.statusTimer = setTimeout(() => {
        this.statusMessage = "";
      }, 3200);
    },
  },
  beforeUnmount() {
    clearTimeout(this.statusTimer);
  },
};
</script>

<style scoped>
.settings-page {
  min-height: 100vh;
  padding: 44px 24px 80px;
  background:
    radial-gradient(circle at top left, rgba(255, 119, 182, 0.22), transparent 24%),
    radial-gradient(circle at top right, rgba(255, 209, 102, 0.12), transparent 24%),
    linear-gradient(180deg, #fff9fc 0%, #fff1f7 100%);
  overflow: hidden;
  position: relative;
}

.settings-page::before,
.settings-page::after {
  content: "";
  position: absolute;
  border-radius: 999px;
  pointer-events: none;
  filter: blur(12px);
  opacity: 0.55;
}

.settings-page::before {
  width: 220px;
  height: 220px;
  top: 110px;
  right: 8%;
  background: rgba(255, 168, 204, 0.18);
  animation: drift 12s ease-in-out infinite;
}

.settings-page::after {
  width: 160px;
  height: 160px;
  left: 7%;
  bottom: 90px;
  background: rgba(255, 215, 229, 0.28);
  animation: drift 10s ease-in-out infinite reverse;
}

.settings-hero,
.settings-grid {
  max-width: 1180px;
  margin: 0 auto;
  position: relative;
  z-index: 1;
}

.settings-hero {
  display: grid;
  grid-template-columns: 1.15fr 0.85fr;
  gap: 24px;
  margin-bottom: 28px;
}

.hero-copy,
.summary-card,
.panel {
  background: rgba(255, 255, 255, 0.92);
  border: 1px solid rgba(255, 116, 177, 0.14);
  border-radius: 28px;
  box-shadow:
    0 22px 60px rgba(167, 54, 110, 0.08),
    inset 0 1px 0 rgba(255, 255, 255, 0.75);
  backdrop-filter: blur(16px);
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
.panel h2,
.preference-row h3 {
  margin: 0;
  color: #4f1d35;
}

.hero-copy h1 {
  font-size: clamp(2rem, 4vw, 3.2rem);
  line-height: 1.05;
}

.hero-copy p:last-child,
.preference-row p,
.security-card p {
  margin: 16px 0 0;
  color: #6f5965;
  line-height: 1.7;
}

.hero-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 22px;
}

.hero-chip {
  padding: 10px 14px;
  border-radius: 999px;
  background: rgba(255, 240, 247, 0.95);
  border: 1px solid rgba(255, 116, 177, 0.16);
  color: #9d2e67;
  font-size: 13px;
  font-weight: 700;
  box-shadow: 0 10px 22px rgba(167, 54, 110, 0.08);
}

.status-banner {
  margin-top: 18px;
  padding: 14px 16px;
  border-radius: 18px;
  font-weight: 600;
}

.status-banner.success {
  background: #e8f9ef;
  color: #1f7a49;
}

.status-banner.error {
  background: #fff0f7;
  color: #a32463;
}

.hero-summary {
  display: grid;
  gap: 14px;
}

.summary-card {
  padding: 18px 20px;
  display: grid;
  gap: 8px;
  transition: transform 180ms ease, box-shadow 180ms ease;
}

.summary-card:hover {
  transform: translateY(-3px);
  box-shadow:
    0 24px 56px rgba(167, 54, 110, 0.11),
    inset 0 1px 0 rgba(255, 255, 255, 0.82);
}

.summary-card span {
  color: #8d6d7d;
  font-size: 13px;
}

.summary-card strong {
  color: #7c1b4f;
  font-size: 28px;
}

.summary-card small {
  color: #8d6d7d;
  line-height: 1.5;
}

.settings-grid {
  display: grid;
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

.panel-head-inline {
  align-items: center;
}

.form-grid,
.password-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.field {
  display: grid;
  gap: 8px;
  color: #7b6470;
  font-size: 14px;
  font-weight: 600;
}

.field input {
  min-height: 52px;
  border-radius: 16px;
  border: 1px solid #f2dbe6;
  background: rgba(255, 250, 253, 0.92);
  padding: 0 16px;
  color: #4f1d35;
  transition: border-color 180ms ease, box-shadow 180ms ease, transform 180ms ease;
}

.field input:focus {
  outline: none;
  border-color: rgba(255, 83, 175, 0.55);
  box-shadow: 0 0 0 4px rgba(255, 83, 175, 0.12);
  transform: translateY(-1px);
}

.preferences-list,
.security-list {
  display: grid;
  gap: 16px;
}

.preference-row,
.security-card {
  border-radius: 22px;
  border: 1px solid #f2dbe6;
  background: rgba(255, 250, 253, 0.94);
  padding: 18px;
}

.preference-row {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 16px;
  align-items: center;
  width: 100%;
  text-align: left;
  cursor: pointer;
  transition: transform 180ms ease, border-color 180ms ease, box-shadow 180ms ease;
}

.preference-row:hover {
  transform: translateY(-2px);
  border-color: rgba(255, 83, 175, 0.24);
  box-shadow: 0 18px 34px rgba(167, 54, 110, 0.08);
}

.preference-copy {
  display: grid;
  gap: 6px;
}

.toggle {
  min-width: 112px;
  min-height: 42px;
  border-radius: 999px;
  display: inline-flex;
  align-items: center;
  justify-content: space-between;
  font-weight: 700;
  font-size: 13px;
  padding: 6px 10px 6px 6px;
  gap: 10px;
  transition: background 180ms ease, color 180ms ease;
}

.toggle.on {
  background: #dff5e7;
  color: #1f7a49;
}

.toggle.off {
  background: #fff0f7;
  color: #a32463;
}

.toggle-track {
  width: 54px;
  height: 30px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.78);
  padding: 3px;
  display: inline-flex;
  align-items: center;
}

.toggle-thumb {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: linear-gradient(135deg, #ff53af, #ff76c0);
  box-shadow: 0 8px 18px rgba(255, 83, 175, 0.28);
  transition: transform 200ms ease;
}

.toggle.on .toggle-thumb {
  transform: translateX(24px);
}

.toggle-label {
  min-width: 28px;
  text-align: right;
}

.security-list {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.single-column {
  grid-template-columns: 1fr;
}

.security-card strong {
  color: #4f1d35;
  font-size: 18px;
}

.security-card {
  transition: transform 180ms ease, box-shadow 180ms ease;
}

.security-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 18px 36px rgba(167, 54, 110, 0.08);
}

.password-full-width {
  grid-column: 1 / -1;
}

.primary-btn,
.ghost-btn {
  min-height: 44px;
  padding: 0 18px;
  border-radius: 999px;
  border: none;
  font-weight: 700;
  cursor: pointer;
}

.primary-btn {
  background: linear-gradient(135deg, #ff53af, #ff76c0);
  color: white;
  box-shadow: 0 16px 30px rgba(255, 83, 175, 0.24);
}

.ghost-btn {
  margin-top: 16px;
  background: #fff0f7;
  color: #a32463;
}

.primary-btn:hover,
.ghost-btn:hover {
  transform: translateY(-1px);
}

.primary-btn:disabled,
.ghost-btn:disabled,
.preference-row:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}

.reveal-card {
  opacity: 0;
  transform: translateY(20px);
  animation: revealUp 560ms ease forwards;
}

.reveal-card-delay-1 {
  animation-delay: 80ms;
}

.reveal-card-delay-2 {
  animation-delay: 150ms;
}

.reveal-card-delay-3 {
  animation-delay: 220ms;
}

.reveal-card-delay-4 {
  animation-delay: 290ms;
}

@keyframes revealUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes drift {
  0%,
  100% {
    transform: translate3d(0, 0, 0) scale(1);
  }
  50% {
    transform: translate3d(0, -12px, 0) scale(1.05);
  }
}

@media (max-width: 980px) {
  .settings-hero,
  .form-grid,
  .password-grid,
  .security-list,
  .preference-row {
    grid-template-columns: 1fr;
  }

  .panel-head {
    flex-direction: column;
    align-items: start;
  }

  .hero-chips {
    gap: 8px;
  }
}
</style>
