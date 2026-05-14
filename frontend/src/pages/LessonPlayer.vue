<template>
  <div v-if="!isLoading && course && lesson" class="player-shell">
    <div class="player-layout">
      <aside class="playlist">
        <router-link :to="`/learning/${course.id}`" class="back-link">
          Back to Course
        </router-link>

        <div class="playlist-header">
          <p class="eyebrow">Lesson Queue</p>
          <h2>{{ course.title }}</h2>
        </div>

        <div class="playlist-items">
          <router-link
            v-for="item in flatLessons"
            :key="item.id"
            :to="`/learning/${course.id}/lessons/${item.id}`"
            class="playlist-item"
            :class="{ active: item.id === lesson.id }"
          >
            <span class="playlist-type">{{ item.type }}</span>
            <strong>{{ item.title }}</strong>
            <small>{{ item.duration }} · {{ statusLabel(item.status) }}</small>
          </router-link>
        </div>
      </aside>

      <main class="lesson-stage">
        <section class="lesson-card">
          <p class="eyebrow">{{ lesson.moduleTitle }}</p>
          <h1>{{ lesson.title }}</h1>
          <p class="lesson-summary">{{ lesson.shortDescription || lesson.description }}</p>

          <div class="lesson-meta">
            <span>{{ lesson.type }}</span>
            <span>{{ lesson.duration }}</span>
            <span>{{ statusLabel(lesson.status) }}</span>
          </div>

          <div v-if="lesson.type === 'video' && lesson.video" class="content-panel">
            <h2>Video Lesson</h2>
            <div class="video-player">
              <video
                v-if="isDirectVideoUrl(lesson.video.url)"
                :src="lesson.video.url"
                controls
                playsinline
                preload="metadata"
              ></video>
              <iframe
                v-else-if="lesson.video.embedUrl"
                :src="lesson.video.embedUrl"
                title="Lesson Video"
                width="100%"
                height="500"
                frameborder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowfullscreen
              ></iframe>
              <p v-else class="video-fallback">
                This provider cannot be embedded directly. 
                <a v-if="lesson.video.url" :href="lesson.video.url" target="_blank" rel="noopener">Watch on provider</a>
              </p>
            </div>
            <a
              v-if="lesson.video.url"
              :href="lesson.video.url"
              target="_blank"
              rel="noopener"
              class="inline-resource-link"
            >
              Open original video
            </a>
            <p v-if="lesson.video.transcript" class="transcript">
              <strong>Transcript:</strong> {{ lesson.video.transcript }}
            </p>
          </div>

          <div v-if="lesson.type === 'quiz' && lesson.quiz" class="content-panel quiz-panel">
            <h2>Quiz: {{ lesson.title }}</h2>

            <div v-if="!quizStarted && !quizSubmitted" class="quiz-start-panel">
              <div>
                <p class="eyebrow">Module Quiz</p>
                <h3>Ready to start?</h3>
                <p>
                  You will have {{ quizTimeLimitMinutes }} minute{{ quizTimeLimitMinutes === 1 ? "" : "s" }}
                  to complete {{ lesson.quiz.questions.length }} question{{ lesson.quiz.questions.length === 1 ? "" : "s" }}.
                </p>
              </div>
              <div class="quiz-start-meta">
                <span>Passing Score: {{ lesson.quiz.passingScore }}%</span>
                <span>Time Limit: {{ quizTimeLimitMinutes }} min</span>
              </div>
              <button type="button" class="primary-btn" @click="startQuiz">Start Quiz</button>
            </div>

            <div v-else-if="!quizSubmitted" class="quiz-active">
              <div class="quiz-header">
                <div class="progress-info">
                  <strong>Progress: {{ currentQuestionIndex + 1 }} / {{ lesson.quiz.questions.length }}</strong>
                </div>
                <div class="passing-score">
                  <span>Passing Score: {{ lesson.quiz.passingScore }}%</span>
                  <span class="timer" :class="{ danger: remainingSeconds <= 60 }">
                    Time Left: {{ formattedRemainingTime }}
                  </span>
                </div>
              </div>

              <div class="question-container">
                <div v-for="(question, qIndex) in lesson.quiz.questions" :key="question.id" class="question-card">
                  <div class="question-header">
                    <h4>Question {{ qIndex + 1 }}</h4>
                  </div>
                  <p class="question-text">{{ question.question }}</p>
                  
                  <div class="options">
                    <label v-for="(option, oIndex) in question.options" :key="option.id" class="option-label">
                      <input 
                        type="radio" 
                        :name="`question-${question.id}`"
                        :value="option.id"
                        v-model="userAnswers[question.id]"
                      />
                      <span class="option-text">{{ option.text }}</span>
                    </label>
                  </div>
                </div>
              </div>

              <div class="quiz-actions">
                <button 
                  type="button" 
                  class="ghost-btn"
                  @click="clearAnswers"
                >
                  Clear All
                </button>
                <button 
                  type="button" 
                  class="primary-btn"
                  @click="submitQuiz"
                  :disabled="isSubmittingQuiz || !isAllAnswered"
                >
                  {{ isSubmittingQuiz ? "Submitting..." : "Submit Quiz" }}
                </button>
              </div>
            </div>

            <div v-else class="quiz-results">
              <div class="results-header" :class="{ passed: quizScore >= lesson.quiz.passingScore }">
                <h3 v-if="quizScore >= lesson.quiz.passingScore" class="success">✓ Quiz Passed!</h3>
                <h3 v-else class="failure">✗ Quiz Not Passed</h3>
                <p class="score">Score: <strong>{{ quizScore }}%</strong></p>
                <p class="target">Passing Score: {{ lesson.quiz.passingScore }}%</p>
              </div>

              <div class="review-answers">
                <h4>Review Your Answers</h4>
                <div v-for="(question, qIndex) in lesson.quiz.questions" :key="question.id" class="answer-review">
                  <div class="review-question">
                    <strong>Question {{ qIndex + 1 }}: {{ question.question }}</strong>
                  </div>
                  <div class="review-your-answer">
                    <span class="label">Your answer:</span>
                    <span 
                      class="answer"
                      :class="{ 
                        correct: userAnswers[question.id] === question.correctAnswer,
                        incorrect: userAnswers[question.id] !== question.correctAnswer && userAnswers[question.id]
                      }"
                    >
                      {{ getOptionText(question, userAnswers[question.id]) || "Not answered" }}
                    </span>
                  </div>
                  <div v-if="userAnswers[question.id] !== question.correctAnswer" class="review-correct-answer">
                    <span class="label">Correct answer:</span>
                    <span class="answer correct">
                      {{ getOptionText(question, question.correctAnswer) }}
                    </span>
                  </div>
                  <p v-if="question.explanation" class="explanation">
                    <strong>Explanation:</strong> {{ question.explanation }}
                  </p>
                </div>
              </div>

              <div class="quiz-result-actions">
                <button 
                  type="button" 
                  class="primary-btn"
                  @click="retakeQuiz"
                >
                  Retake Quiz
                </button>
              </div>
            </div>
          </div>

          <div class="lesson-copy">
            <h2>Lesson Overview</h2>
            <p>{{ lesson.description }}</p>
          </div>

          <div class="lesson-copy" v-if="lesson.keyTakeaways?.length">
            <h2>Key Takeaways</h2>
            <ul class="takeaway-list">
              <li v-for="item in lesson.keyTakeaways" :key="item">{{ item }}</li>
            </ul>
          </div>

          <div v-if="lesson.type === 'reading' && lesson.objective" class="content-panel reading-goal-panel">
            <p class="eyebrow">Reading Goal</p>
            <h2>{{ lesson.objective }}</h2>
            <p>
              Read the explanation carefully, connect it with the key takeaways, then complete the
              practice task before moving on.
            </p>
          </div>

          <div v-if="lesson.type === 'reading' && lesson.reading?.body" class="content-panel guided-reading-panel">
            <h2>Guided Reading</h2>
            <p class="guided-reading-body">{{ lesson.reading.body }}</p>
          </div>

          <div v-if="lesson.type === 'reading' && lesson.content" class="content-panel reading-practice-panel">
            <h2>Practice Task</h2>
            <p>{{ lesson.content }}</p>
          </div>

          <div v-if="lesson.type === 'reading' && lesson.reading?.url" class="content-panel reading-file-panel">
            <h2>Supporting Resource</h2>
            <p>Use this file only as extra support after completing the guided reading task.</p>
            <a
              :href="lesson.reading.url"
              target="_blank"
              rel="noopener"
              class="resource-card wide"
              :download="lesson.reading.fileName || null"
            >
              <strong>{{ lesson.reading.fileName || "Open reading file" }}</strong>
              <span>{{ lesson.reading.fileType || "Reading document" }}</span>
            </a>
          </div>

          <div class="content-panel notes-panel">
            <h2>Study Notes Prompt</h2>
            <p>{{ lesson.notesPrompt }}</p>
          </div>

          <div v-if="canTakeLessonNotes" class="content-panel personal-notes-panel">
            <div class="notes-head">
              <div>
                <h2>My Lesson Notes</h2>
                <p>Write down the main points you want to remember from this lesson.</p>
              </div>
              <span class="save-status">{{ noteStatus }}</span>
            </div>
            <textarea
              v-model="lessonNote"
              rows="6"
              maxlength="3000"
              placeholder="Example: new vocabulary, grammar patterns, questions to review later..."
            ></textarea>
            <div class="notes-actions">
              <small>{{ lessonNote.length }}/3000 characters</small>
              <button type="button" class="ghost-btn" @click="saveLessonNote" :disabled="isSavingNote">
                {{ isSavingNote ? "Saving..." : "Save Note" }}
              </button>
            </div>
          </div>

          <div class="lesson-actions">
            <router-link
              v-if="previousLesson"
              :to="`/learning/${course.id}/lessons/${previousLesson.id}`"
              class="ghost-btn"
            >
              Previous Lesson
            </router-link>
            <button class="primary-btn" @click="openCompleteModal" :disabled="isSubmitting || lesson.status === 'completed' || (lesson.type === 'quiz' && (!quizSubmitted || quizScore < lesson.quiz.passingScore))">
              {{ lesson.status === 'completed' ? 'Completed' : isSubmitting ? 'Saving...' : lesson.type === 'quiz' && !quizSubmitted ? 'Complete the quiz first' : lesson.type === 'quiz' && quizScore < lesson.quiz.passingScore ? `Pass required (${quizScore}% / ${lesson.quiz.passingScore}%)` : 'Mark as Completed' }}
            </button>
            <router-link
              v-if="nextLesson"
              :to="`/learning/${course.id}/lessons/${nextLesson.id}`"
              class="ghost-btn"
            >
              Next Lesson
            </router-link>
          </div>
        </section>
      </main>
    </div>

    <transition name="modal-fade">
      <div v-if="showCompleteModal" class="modal-overlay" @click.self="closeCompleteModal">
        <div class="confirm-modal">
          <p class="eyebrow">Confirm Progress</p>
          <h2>Mark this lesson as completed?</h2>
          <p>
            This will update your course progress for
            <strong>{{ lesson.title }}</strong>
            and unlock the next step in your learning flow.
          </p>
          <div class="modal-actions">
            <button type="button" class="ghost-btn" @click="closeCompleteModal" :disabled="isSubmitting">
              Cancel
            </button>
            <button type="button" class="primary-btn" @click="markCompleted" :disabled="isSubmitting">
              {{ isSubmitting ? "Saving..." : "Yes, mark completed" }}
            </button>
          </div>
        </div>
      </div>
    </transition>
  </div>

  <div v-else-if="isLoading" class="missing-state">
    <h1>Loading lesson...</h1>
  </div>

  <div v-else class="missing-state">
    <h1>Lesson not found</h1>
    <router-link to="/my-learning">Return to My Learning</router-link>
  </div>
</template>

<script>
import api from "../api/axios";

export default {
  name: "LessonPlayer",
  data() {
    return {
      course: null,
      isLoading: true,
      isSubmitting: false,
      showCompleteModal: false,
      userAnswers: {},
      quizSubmitted: false,
      quizStarted: false,
      quizScore: 0,
      isSubmittingQuiz: false,
      remainingSeconds: 0,
      timerId: null,
      lessonNote: "",
      isSavingNote: false,
      noteStatus: "Not saved yet",
      activeLessonStartedAt: null,
      activeLessonKey: "",
      isFlushingStudyTime: false,
    };
  },
  async created() {
    await this.loadCourse();
  },
  beforeUnmount() {
    this.stopQuizTimer();
    this.flushLessonStudyTime();
  },
  async beforeRouteLeave(to, from, next) {
    await this.flushLessonStudyTime();
    next();
  },
  watch: {
    "$route.params.lessonId": {
      async handler(newLessonId, oldLessonId) {
        if (oldLessonId && newLessonId !== oldLessonId) {
          await this.flushLessonStudyTime();
        }
        await this.loadCourse();
      },
    },
  },
  computed: {
    flatLessons() {
      return this.course
        ? this.course.modules.flatMap((module) =>
            module.lessons.map((lesson) => ({
              ...lesson,
              moduleId: module.id,
              moduleTitle: module.title,
            }))
          )
        : [];
    },
    lesson() {
      return this.flatLessons.find((item) => item.id === this.$route.params.lessonId) || null;
    },
    currentLessonIndex() {
      return this.flatLessons.findIndex((item) => item.id === this.lesson?.id);
    },
    previousLesson() {
      return this.currentLessonIndex > 0 ? this.flatLessons[this.currentLessonIndex - 1] : null;
    },
    nextLesson() {
      return this.currentLessonIndex >= 0 && this.currentLessonIndex < this.flatLessons.length - 1
        ? this.flatLessons[this.currentLessonIndex + 1]
        : null;
    },
    isAllAnswered() {
      if (!this.lesson?.quiz?.questions) return false;
      return this.lesson.quiz.questions.every((q) => this.userAnswers[q.id]);
    },
    currentQuestionIndex() {
      return this.lesson?.quiz?.questions?.length ? 0 : -1;
    },
    canTakeLessonNotes() {
      return ["video", "reading"].includes(this.lesson?.type);
    },
    quizTimeLimitMinutes() {
      return Number(this.lesson?.quiz?.timeLimitMinutes) || 10;
    },
    formattedRemainingTime() {
      const minutes = Math.floor(this.remainingSeconds / 60);
      const seconds = this.remainingSeconds % 60;
      return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
    },
  },
  methods: {
    openCompleteModal() {
      if (!this.lesson || this.lesson.status === "completed") {
        return;
      }

      this.showCompleteModal = true;
    },
    closeCompleteModal() {
      if (this.isSubmitting) {
        return;
      }

      this.showCompleteModal = false;
    },
    async loadCourse() {
      this.isLoading = true;
      this.resetQuizState();
      try {
        const res = await api.get(`/users/me/learning/${this.$route.params.courseId}`);
        this.course = res.data.course;
        this.loadLessonNote();
        const activeLesson = this.flatLessons.find((item) => item.id === this.$route.params.lessonId);
        if (activeLesson?.status === "locked") {
          alert("Please complete the previous lesson before opening this one.");
          this.$router.replace(`/learning/${this.course.id}`);
        } else if (activeLesson) {
          this.startLessonStudyTimer(activeLesson);
        }
      } catch (error) {
        console.error("Error loading lesson workspace:", error);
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
    isDirectVideoUrl(url = "") {
      return /\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(url);
    },
    startLessonStudyTimer(activeLesson) {
      this.activeLessonStartedAt = Date.now();
      this.activeLessonKey = `${this.course.id}:${activeLesson.id}`;
    },
    async flushLessonStudyTime() {
      if (!this.activeLessonStartedAt || !this.activeLessonKey || this.isFlushingStudyTime) {
        return;
      }

      const [courseId, lessonId] = this.activeLessonKey.split(":");
      const startedAtMs = this.activeLessonStartedAt;
      const endedAtMs = Date.now();
      const durationSeconds = Math.round((endedAtMs - startedAtMs) / 1000);

      this.activeLessonStartedAt = null;
      this.activeLessonKey = "";

      if (durationSeconds < 3) {
        return;
      }

      try {
        this.isFlushingStudyTime = true;
        await api.post(`/users/me/learning/${courseId}/lessons/${lessonId}/study-time`, {
          durationSeconds,
          startedAt: new Date(startedAtMs).toISOString(),
          endedAt: new Date(endedAtMs).toISOString(),
        });
      } catch (error) {
        console.error("Error tracking lesson study time:", error);
      } finally {
        this.isFlushingStudyTime = false;
      }
    },
    async markCompleted() {
      if (!this.course || !this.lesson || this.lesson.status === "completed") {
        return;
      }

      try {
        this.isSubmitting = true;
        const res = await api.post("/users/me/progress/complete", {
          courseId: this.course.id,
          lessonId: this.lesson.id,
          answers: this.lesson.type === "quiz" ? this.userAnswers : {},
        });

        this.course = res.data.course;
        this.showCompleteModal = false;
      } catch (error) {
        console.error("Error updating lesson progress:", error);
        alert(error.response?.data?.message || "Unable to update lesson progress.");
      } finally {
        this.isSubmitting = false;
      }
    },
    getOptionText(question, optionId) {
      const option = question.options?.find((opt) => opt.id === optionId);
      return option?.text || null;
    },
    submitQuiz() {
      if (!this.lesson?.quiz?.questions || !this.isAllAnswered) {
        return;
      }

      this.stopQuizTimer();
      this.isSubmittingQuiz = true;
      
      // Calculate score
      const correctCount = this.lesson.quiz.questions.reduce((count, question) => {
        return this.userAnswers[question.id] === question.correctAnswer ? count + 1 : count;
      }, 0);
      
      this.quizScore = Math.round((correctCount / this.lesson.quiz.questions.length) * 100);
      this.quizSubmitted = true;
      
      setTimeout(() => {
        this.isSubmittingQuiz = false;
      }, 500);
    },
    clearAnswers() {
      this.userAnswers = {};
    },
    retakeQuiz() {
      this.resetQuizState();
    },
    resetQuizState() {
      this.stopQuizTimer();
      this.userAnswers = {};
      this.quizSubmitted = false;
      this.quizStarted = false;
      this.quizScore = 0;
      this.remainingSeconds = this.quizTimeLimitMinutes * 60;
    },
    startQuiz() {
      this.userAnswers = {};
      this.quizScore = 0;
      this.quizSubmitted = false;
      this.quizStarted = true;
      this.remainingSeconds = this.quizTimeLimitMinutes * 60;
      this.stopQuizTimer();
      this.timerId = window.setInterval(() => {
        if (this.remainingSeconds <= 1) {
          this.remainingSeconds = 0;
          this.submitQuizDueToTimeout();
          return;
        }
        this.remainingSeconds -= 1;
      }, 1000);
    },
    stopQuizTimer() {
      if (this.timerId) {
        window.clearInterval(this.timerId);
        this.timerId = null;
      }
    },
    submitQuizDueToTimeout() {
      this.stopQuizTimer();
      this.isSubmittingQuiz = true;

      const questions = this.lesson?.quiz?.questions || [];
      const correctCount = questions.reduce((count, question) => {
        return this.userAnswers[question.id] === question.correctAnswer ? count + 1 : count;
      }, 0);

      this.quizScore = questions.length ? Math.round((correctCount / questions.length) * 100) : 0;
      this.quizSubmitted = true;
      this.isSubmittingQuiz = false;
    },
    loadLessonNote() {
      const notes = this.course?.lessonNotes || {};
      this.lessonNote = notes[this.$route.params.lessonId] || "";
      this.noteStatus = this.lessonNote ? "Saved" : "Not saved yet";
    },
    async saveLessonNote() {
      if (!this.canTakeLessonNotes || !this.course || !this.lesson) {
        return;
      }

      try {
        this.isSavingNote = true;
        this.noteStatus = "Saving...";
        await api.put(`/users/me/learning/${this.course.id}/lessons/${this.lesson.id}/note`, {
          note: this.lessonNote,
        });
        this.noteStatus = "Saved";
      } catch (error) {
        console.error("Error saving lesson note:", error);
        this.noteStatus = "Save failed";
        alert(error.response?.data?.message || "Unable to save lesson note.");
      } finally {
        this.isSavingNote = false;
      }
    },

  },
};
</script>

<style scoped>
.player-shell {
  min-height: 100vh;
  background: linear-gradient(180deg, #fff7fb 0%, #fff1f7 100%);
  padding: 30px 24px 70px;
}

.player-layout {
  max-width: 1280px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: 340px 1fr;
  gap: 22px;
}

.playlist,
.lesson-card {
  background: rgba(255, 255, 255, 0.96);
  border-radius: 28px;
  border: 1px solid rgba(255, 116, 177, 0.14);
  box-shadow: 0 18px 45px rgba(167, 54, 110, 0.08);
}

.playlist {
  padding: 22px;
  align-self: start;
  position: sticky;
  top: 24px;
}

.back-link {
  display: inline-block;
  margin-bottom: 18px;
  color: #a32463;
  font-weight: 700;
}

.playlist-header {
  margin-bottom: 18px;
}

.eyebrow {
  margin: 0 0 10px;
  text-transform: uppercase;
  letter-spacing: 0.16em;
  font-size: 12px;
  color: #ca4e87;
  font-weight: 700;
}

.playlist-header h2,
.lesson-card h1 {
  margin: 0;
  color: #4f1d35;
}

.playlist-items {
  display: grid;
  gap: 10px;
}

.playlist-item {
  display: grid;
  gap: 6px;
  padding: 14px;
  border-radius: 18px;
  text-decoration: none;
  color: inherit;
  background: #fff8fb;
  border: 1px solid #f2dbe6;
}

.playlist-item.active {
  background: linear-gradient(135deg, #ffeff7, #fff7fb);
  border-color: #f0b8d0;
}

.playlist-type {
  font-size: 11px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: #b04b7e;
  font-weight: 700;
}

.playlist-item strong {
  color: #592340;
}

.playlist-item small {
  color: #8a6b79;
}

.lesson-card {
  padding: 28px;
}

.lesson-card h1 {
  font-size: clamp(2rem, 4vw, 2.8rem);
}

.lesson-summary {
  margin: 14px 0 0;
  color: #6f5965;
  font-size: 16px;
  line-height: 1.75;
}

.lesson-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin: 16px 0 22px;
  color: #816876;
}

.lesson-meta span {
  padding: 8px 12px;
  border-radius: 999px;
  background: #fff0f7;
}

/* Video Player Styles */
.video-player {
  margin-bottom: 16px;
  border-radius: 20px;
  overflow: hidden;
  background: #fde8f2;
}

.video-player iframe,
.video-player video {
  display: block;
  width: 100%;
  border: none;
}

.video-player video {
  max-height: 560px;
  background: #1f1020;
}

.video-fallback {
  padding: 20px;
  text-align: center;
  color: #816876;
}

.transcript {
  padding: 16px;
  background: #fef5f9;
  border-radius: 12px;
  font-size: 14px;
  line-height: 1.6;
  color: #6f5965;
}

.inline-resource-link {
  width: fit-content;
  min-height: 40px;
  padding: 0 14px;
  margin-bottom: 14px;
  border-radius: 999px;
  background: #fff0f7;
  color: #a32463;
  font-weight: 700;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
}

.reading-goal-panel {
  background: linear-gradient(135deg, #fff8fb 0%, #fff 100%);
  border-color: rgba(255, 77, 166, 0.2);
}

.reading-goal-panel h2 {
  margin-top: 4px;
}

.guided-reading-body,
.reading-practice-panel p,
.reading-file-panel p {
  white-space: pre-line;
  line-height: 1.8;
}

.reading-practice-panel {
  background: #fffdf7;
  border-color: rgba(230, 165, 75, 0.2);
}

/* Quiz Panel Styles */
.quiz-panel {
  background: #fef5f9 !important;
}

.quiz-active {
  display: grid;
  gap: 20px;
}

.quiz-start-panel {
  display: grid;
  gap: 18px;
  padding: 22px;
  border-radius: 16px;
  background: white;
  border: 1px solid rgba(255, 116, 177, 0.12);
}

.quiz-start-panel h3 {
  margin: 0 0 10px;
  color: #4f1d35;
  font-size: 26px;
}

.quiz-start-panel p {
  margin: 0;
  color: #6f5965;
  line-height: 1.7;
}

.quiz-start-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.quiz-start-meta span,
.timer {
  padding: 8px 12px;
  border-radius: 999px;
  background: #fff0f7;
  color: #a32463;
  font-weight: 700;
  font-size: 13px;
}

.timer.danger {
  background: #ffe8ed;
  color: #b42346;
}

.quiz-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  background: white;
  border-radius: 12px;
  border: 1px solid rgba(255, 116, 177, 0.12);
}

.progress-info {
  font-weight: 700;
  color: #4f1d35;
  font-size: 16px;
}

.passing-score {
  color: #816876;
  font-size: 13px;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  justify-content: flex-end;
  align-items: center;
}

.question-container {
  display: grid;
  gap: 20px;
}

.question-card {
  background: white;
  padding: 24px;
  border-radius: 16px;
  border: 1px solid rgba(255, 116, 177, 0.12);
}

.question-header {
  margin-bottom: 14px;
}

.question-header h4 {
  margin: 0;
  color: #cf4d88;
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: 0.1em;
}

.question-text {
  margin: 0 0 18px;
  color: #4f1d35;
  font-size: 18px;
  font-weight: 600;
  line-height: 1.5;
}

.options {
  display: grid;
  gap: 12px;
  margin-bottom: 0;
}

.option-label {
  display: flex;
  gap: 12px;
  padding: 14px;
  border-radius: 12px;
  background: #fff9fb;
  cursor: pointer;
  transition: all 0.2s ease;
  border: 2px solid transparent;
}

.option-label:hover {
  background: #fff0f7;
  border-color: #ffb3d9;
}

.option-label input[type="radio"] {
  cursor: pointer;
  accent-color: #ff4da6;
  margin-top: 2px;
  flex-shrink: 0;
}

.option-text {
  color: #6f5965;
  font-size: 15px;
  line-height: 1.5;
  flex: 1;
}

.quiz-actions {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  margin-top: 20px;
}

.quiz-results {
  display: grid;
  gap: 24px;
}

.results-header {
  padding: 28px;
  border-radius: 16px;
  text-align: center;
  background: white;
  border: 2px solid #ffb3d9;
}

.results-header.passed {
  background: #f0fff7;
  border-color: #5dd5a0;
}

.results-header h3 {
  margin: 0 0 12px;
  font-size: 28px;
}

.results-header h3.success {
  color: #22863a;
}

.results-header h3.failure {
  color: #cb2431;
}

.results-header .score {
  margin: 12px 0 8px;
  font-size: 24px;
  color: #4f1d35;
}

.results-header .score strong {
  font-size: 32px;
}

.results-header .target {
  margin: 8px 0 0;
  color: #816876;
  font-size: 14px;
}

.review-answers {
  background: white;
  padding: 24px;
  border-radius: 16px;
  border: 1px solid rgba(255, 116, 177, 0.12);
}

.review-answers h4 {
  margin: 0 0 20px;
  color: #4f1d35;
  font-size: 18px;
}

.answer-review {
  padding: 16px;
  margin-bottom: 16px;
  background: #fef5f9;
  border-radius: 12px;
  border-left: 4px solid #cf4d88;
}

.answer-review:last-child {
  margin-bottom: 0;
}

.review-question {
  margin-bottom: 12px;
  color: #4f1d35;
  font-weight: 600;
  font-size: 15px;
}

.review-your-answer,
.review-correct-answer {
  display: flex;
  gap: 12px;
  margin-bottom: 8px;
  font-size: 14px;
}

.review-your-answer .label,
.review-correct-answer .label {
  color: #816876;
  font-weight: 600;
  flex-shrink: 0;
}

.review-your-answer .answer {
  color: #6f5965;
  flex: 1;
}

.review-your-answer .answer.correct {
  color: #22863a;
  font-weight: 600;
}

.review-your-answer .answer.incorrect {
  color: #cb2431;
  font-weight: 600;
}

.review-correct-answer .answer {
  color: #22863a;
  font-weight: 600;
  flex: 1;
}

.explanation {
  margin: 12px 0 0 0;
  padding: 12px;
  background: rgba(0, 0, 0, 0.05);
  border-radius: 8px;
  font-size: 13px;
  color: #6f5965;
  line-height: 1.5;
}

.quiz-result-actions {
  display: flex;
  gap: 12px;
  justify-content: center;
  margin-top: 20px;
}

.quiz-result-actions button {
  min-width: 140px;
}

.video-placeholder {
  min-height: 320px;
  border-radius: 24px;
  background:
    radial-gradient(circle at top right, rgba(255, 255, 255, 0.18), transparent 20%),
    linear-gradient(135deg, #5f173e 0%, #a52665 60%, #ea5da5 100%);
  color: white;
  padding: 28px;
  display: flex;
  align-items: end;
  margin-bottom: 24px;
}

.player-badge {
  display: inline-block;
  margin-bottom: 16px;
  padding: 7px 12px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.18);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.video-placeholder h3 {
  margin: 0 0 10px;
  font-size: 28px;
  max-width: 620px;
}

.video-placeholder p {
  margin: 0;
  max-width: 620px;
  line-height: 1.7;
  color: rgba(255, 255, 255, 0.88);
}

.lesson-copy {
  margin-bottom: 24px;
}

.lesson-copy h2,
.content-panel h2 {
  margin: 0 0 12px;
  color: #4f1d35;
}

.lesson-copy p,
.content-panel p,
.empty-copy {
  margin: 0;
  color: #705964;
  line-height: 1.75;
}

.takeaway-list {
  margin: 0;
  padding-left: 18px;
  display: grid;
  gap: 10px;
  color: #705964;
  line-height: 1.7;
}

.content-panel {
  margin-bottom: 24px;
  padding: 20px;
  border-radius: 22px;
  background: #fff9fc;
  border: 1px solid #f2dbe6;
}

.assignment-meta {
  margin-top: 14px;
  display: flex;
  justify-content: space-between;
  gap: 12px;
  color: #705964;
}

.assignment-meta strong {
  color: #4f1d35;
  text-transform: capitalize;
}

.notes-panel {
  background: linear-gradient(135deg, #fff4fa, #fffafd);
}

.personal-notes-panel {
  background: #fffdfd;
}

.notes-head {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  align-items: start;
  margin-bottom: 14px;
}

.notes-head p {
  margin: 8px 0 0;
  color: #705964;
}

.save-status {
  flex-shrink: 0;
  padding: 7px 10px;
  border-radius: 999px;
  background: #fff0f7;
  color: #a32463;
  font-size: 12px;
  font-weight: 700;
}

.personal-notes-panel textarea {
  width: 100%;
  box-sizing: border-box;
  border: 1px solid #f2dbe6;
  border-radius: 16px;
  padding: 14px;
  color: #4f1d35;
  background: #fffafd;
  resize: vertical;
  font: inherit;
  line-height: 1.6;
}

.notes-actions {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  align-items: center;
  margin-top: 12px;
}

.notes-actions small {
  color: #8a6b79;
}

.resource-list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 14px;
}

.resource-card {
  background: #fff8fb;
  border: 1px solid #f2dbe6;
  border-radius: 18px;
  padding: 16px;
  display: grid;
  gap: 6px;
  text-decoration: none;
}

.resource-card.wide {
  margin-top: 14px;
}

.resource-card strong {
  color: #592340;
}

.resource-card span {
  color: #8a6b79;
  font-size: 14px;
}

.resource-card small {
  color: #a32463;
  font-weight: 700;
}

.lesson-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.primary-btn,
.ghost-btn {
  min-height: 46px;
  padding: 0 18px;
  border-radius: 999px;
  border: none;
  font-weight: 700;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.primary-btn {
  background: linear-gradient(135deg, #ff4da6, #ff86c5);
  color: white;
}

.primary-btn:disabled {
  opacity: 0.7;
  cursor: wait;
}

.ghost-btn {
  color: #a32463;
  background: #fff0f7;
}

.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(68, 18, 45, 0.35);
  backdrop-filter: blur(6px);
  display: grid;
  place-items: center;
  padding: 24px;
  z-index: 100;
}

.confirm-modal {
  width: min(100%, 460px);
  background: rgba(255, 255, 255, 0.97);
  border: 1px solid rgba(255, 116, 177, 0.16);
  border-radius: 28px;
  box-shadow: 0 24px 60px rgba(92, 27, 61, 0.18);
  padding: 28px;
}

.confirm-modal h2 {
  margin: 0 0 12px;
  color: #4f1d35;
}

.confirm-modal p {
  margin: 0;
  color: #6f5965;
  line-height: 1.75;
}

.modal-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 22px;
}

.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: opacity 180ms ease;
}

.modal-fade-enter-active .confirm-modal,
.modal-fade-leave-active .confirm-modal {
  transition: transform 180ms ease, opacity 180ms ease;
}

.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
}

.modal-fade-enter-from .confirm-modal,
.modal-fade-leave-to .confirm-modal {
  opacity: 0;
  transform: translateY(10px) scale(0.98);
}

.missing-state {
  min-height: 70vh;
  display: grid;
  place-items: center;
  text-align: center;
  padding: 24px;
}

@media (max-width: 1024px) {
  .player-layout {
    grid-template-columns: 1fr;
  }

  .playlist {
    position: static;
  }
}
</style>
