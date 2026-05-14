
<template>
  <div class="admin-form-page">
    <section class="page-hero">
      <div>
        <p class="eyebrow">Admin Course Builder</p>
        <h1>{{ isEditMode ? "Edit learning experience" : "Create a new learning experience" }}</h1>
        <p>
          Build a complete course with course details, downloadable materials, modules,
          and lesson types such as video, reading, and quiz.
        </p>
      </div>
      <router-link to="/admin/courses" class="secondary-btn">Back to Courses</router-link>
    </section>

    <section class="builder-shell">
      <form class="builder-form" @submit.prevent="saveCourse">
        <article class="panel">
          <div class="panel-head">
            <div>
              <p class="panel-eyebrow">Course Basics</p>
              <h2>Core information</h2>
            </div>
          </div>

          <div class="grid two">
            <label>
              <span>Title</span>
              <input v-model="form.title" type="text" required />
            </label>
            <label>
              <span>Instructor</span>
              <input v-model="form.instructor" type="text" placeholder="Aiko Tanaka" />
            </label>
            <label>
              <span>Level</span>
              <input v-model="form.level" type="text" placeholder="Beginner to Intermediate" />
            </label>
            <label>
              <span>Duration</span>
              <input v-model="form.duration" type="text" placeholder="24 hours" />
            </label>
            <label>
              <span>Price</span>
              <input v-model.number="form.price" type="number" min="0" required />
            </label>
            <label>
              <span>Image URL</span>
              <input v-model="form.image" type="text" placeholder="/images/courses/japanese-speaking.jpg" />
            </label>
          </div>

          <label class="stack top-gap">
            <span>Description</span>
            <textarea v-model="form.description" rows="4" required></textarea>
          </label>

          <label class="checkbox-row top-gap">
            <input v-model="form.isFeatured" type="checkbox" />
            <span>Show this course in featured sections</span>
          </label>

          <div class="type-panel top-gap payment-qr-panel">
            <div class="panel-head between compact-head">
              <div>
                <p class="panel-eyebrow">Course Payment QR</p>
                <h3>Bank transfer QR code</h3>
              </div>
              <a v-if="form.paymentQr.url" :href="form.paymentQr.url" target="_blank" rel="noopener" class="text-btn">
                Open QR
              </a>
            </div>

            <div class="payment-qr-grid">
              <div class="payment-qr-preview">
                <img v-if="form.paymentQr.url" :src="form.paymentQr.url" alt="Course payment QR preview" />
                <div v-else>
                  <strong>No QR uploaded</strong>
                  <span>Upload a real bank QR image for this course.</span>
                </div>
              </div>
              <label class="stack">
                <span>Upload QR Image</span>
                <input type="file" accept="image/png,image/jpeg,image/webp" @change="uploadPaymentQr($event)" />
                <small class="field-hint">
                  Accepted: JPG, PNG, WEBP. Learners will scan this QR on the payment page.
                </small>
                <small v-if="form.paymentQr.fileName" class="field-hint">
                  Current file: {{ form.paymentQr.fileName }}
                </small>
                <p v-if="isUploadingPaymentQr" class="upload-status">Uploading QR...</p>
              </label>
            </div>
          </div>
        </article>

        <article class="panel">
          <div class="panel-head between">
            <div>
              <p class="panel-eyebrow">Course Materials</p>
              <h2>Downloads and supporting files</h2>
            </div>
            <button type="button" class="ghost-btn" @click="addCourseMaterial">Add Material</button>
          </div>

          <div v-if="form.materials.length" class="stack-list">
            <div v-for="(material, materialIndex) in form.materials" :key="material.id" class="nested-card">
              <div class="grid four">
                <label>
                  <span>Name</span>
                  <input v-model="material.name" type="text" placeholder="Starter Phrasebook" />
                </label>
                <label>
                  <span>Type</span>
                  <input v-model="material.type" type="text" placeholder="PDF" />
                </label>
                <label>
                  <span>Size</span>
                  <input v-model="material.size" type="text" placeholder="2.4 MB" />
                </label>
                <label>
                  <span>URL</span>
                  <input v-model="material.url" type="text" placeholder="Upload a file to generate the URL" readonly />
                </label>
              </div>
              <label class="stack top-gap material-upload-field">
                <span>Upload Material File</span>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.zip,.txt,.csv,.jpg,.jpeg,.png,.mp3,.wav"
                  @change="uploadCourseMaterial($event, material)"
                />
                <small class="field-hint">
                  Uploading a file will save it on the backend and fill the material details automatically.
                </small>
              </label>
              <p v-if="uploadingMaterialId === material.id" class="upload-status">Uploading material...</p>
              <div class="row-actions">
                <label class="checkbox-row compact">
                  <input v-model="material.downloadable" type="checkbox" />
                  <span>Download enabled</span>
                </label>
                <a v-if="material.url" :href="material.url" target="_blank" rel="noopener" class="text-btn">
                  Open file
                </a>
                <button type="button" class="text-btn danger" @click="removeCourseMaterial(materialIndex)">Remove Material</button>
              </div>
            </div>
          </div>
          <div v-else class="empty-panel">No course materials yet.</div>
        </article>

        <article class="panel">
          <div class="panel-head between">
            <div>
              <p class="panel-eyebrow">Course Structure</p>
              <h2>Modules and lessons</h2>
              <p class="panel-copy">
                Create modules first, then add lessons inside each module. Each lesson can be a video,
                reading, or quiz experience.
              </p>
            </div>
            <button type="button" class="ghost-btn" @click="addModule">Add Module</button>
          </div>

          <div v-if="form.modules.length" class="stack-list">
            <details
              v-for="(module, moduleIndex) in form.modules"
              :key="module.id"
              class="module-card module-accordion"
              :open="moduleIndex === 0"
            >
              <summary class="accordion-summary module-summary">
                <div class="summary-copy">
                  <p class="panel-eyebrow">Module {{ moduleIndex + 1 }}</p>
                  <h3>{{ module.title || "Untitled module" }}</h3>
                  <p class="summary-meta">
                    {{ (module.lessons || []).length }} lesson{{ (module.lessons || []).length === 1 ? "" : "s" }}
                  </p>
                </div>
                <span class="summary-caret">Open</span>
              </summary>

              <div class="accordion-body">
              <div class="row-actions section-actions">
                <button type="button" class="ghost-btn small-btn" @click="addLesson(moduleIndex)">Add Lesson</button>
                <button type="button" class="text-btn danger" @click="removeModule(moduleIndex)">Remove Module</button>
              </div>

              <div class="grid three top-gap">
                <label>
                  <span>Module Title</span>
                  <input v-model="module.title" type="text" placeholder="Module 1: Core Basics" />
                </label>
                <label>
                  <span>Module ID</span>
                  <input v-model="module.id" type="text" placeholder="core-basics" />
                </label>
                <label>
                  <span>Order</span>
                  <input v-model.number="module.order" type="number" min="1" />
                </label>
              </div>

              <label class="stack top-gap">
                <span>Module Description</span>
                <textarea v-model="module.description" rows="3"></textarea>
              </label>

              <div v-if="module.lessons.length" class="stack-list top-gap">
                <details
                  v-for="(lesson, lessonIndex) in module.lessons"
                  :key="lesson.id"
                  class="lesson-card lesson-accordion"
                  :open="lessonIndex === 0"
                >
                  <summary class="accordion-summary lesson-summary">
                    <div class="summary-copy">
                      <p class="panel-eyebrow">Lesson {{ lessonIndex + 1 }}</p>
                      <h4>{{ lesson.title || "Untitled lesson" }}</h4>
                      <p class="summary-meta">
                        <span class="lesson-type-badge">{{ lesson.type }}</span>
                        <span>{{ lesson.duration || "No duration" }}</span>
                        <span>{{ lesson.status || "published" }}</span>
                      </p>
                    </div>
                    <span class="summary-caret">Open</span>
                  </summary>

                  <div class="accordion-body">
                  <div class="row-actions section-actions">
                    <button type="button" class="text-btn danger" @click="removeLesson(moduleIndex, lessonIndex)">Remove Lesson</button>
                  </div>

                  <div class="lesson-edit-layout top-gap">
                    <div class="lesson-edit-fields">
                  <div class="grid four top-gap">
                    <label>
                      <span>Lesson Title</span>
                      <input v-model="lesson.title" type="text" placeholder="Alphabet and Pronunciation" />
                    </label>
                    <label>
                      <span>Lesson Type</span>
                      <select v-model="lesson.type">
                        <option value="video">Video</option>
                        <option value="reading">Reading</option>
                        <option value="quiz">Quiz</option>
                      </select>
                    </label>
                    <label>
                      <span>Lesson ID</span>
                      <input v-model="lesson.id" type="text" placeholder="alphabet-foundation" />
                    </label>
                    <label>
                      <span>Order</span>
                      <input v-model.number="lesson.order" type="number" min="1" />
                    </label>
                  </div>

                  <div class="grid four top-gap">
                    <label>
                      <span>Slug</span>
                      <input v-model="lesson.slug" type="text" placeholder="alphabet-and-pronunciation" />
                    </label>
                    <label>
                      <span>Duration</span>
                      <input v-model="lesson.duration" type="text" placeholder="18 min" />
                    </label>
                    <label>
                      <span>Status</span>
                      <select v-model="lesson.status">
                        <option value="published">Published</option>
                        <option value="draft">Draft</option>
                      </select>
                    </label>
                    <label>
                      <span>Thumbnail</span>
                      <input v-model="lesson.thumbnail" type="text" placeholder="/images/lessons/alphabet.jpg" />
                    </label>
                  </div>

                  <label class="stack top-gap">
                    <span>Objective</span>
                    <input v-model="lesson.objective" type="text" placeholder="What should learners achieve after this lesson?" />
                  </label>
                  <label class="stack top-gap">
                    <span>Short Description</span>
                    <input v-model="lesson.shortDescription" type="text" placeholder="Short summary shown in the lesson list" />
                  </label>
                  <label class="stack top-gap">
                    <span>Lesson Description</span>
                    <textarea v-model="lesson.description" rows="3"></textarea>
                  </label>
                  <label class="stack top-gap">
                    <span>{{ lesson.type === "reading" ? "Reading Practice Task" : "Main Content" }}</span>
                    <textarea v-model="lesson.content" rows="4"></textarea>
                    <small v-if="lesson.type === 'reading'" class="field-hint">
                      For reading lessons, use this as the learner's short practice task after the guided reading.
                    </small>
                  </label>
                  <label class="stack top-gap">
                    <span>Key Takeaways</span>
                    <textarea v-model="lesson.takeawaysText" rows="3" placeholder="One takeaway per line"></textarea>
                  </label>

                  <div v-if="lesson.type === 'video'" class="type-panel top-gap">
                    <p class="panel-eyebrow">Video Lesson</p>
                    <div class="grid three">
                      <label>
                        <span>Provider</span>
                        <input v-model="lesson.video.provider" type="text" placeholder="youtube" />
                      </label>
                      <label>
                        <span>Video URL</span>
                        <input v-model="lesson.video.url" type="text" placeholder="https://youtube.com/watch?v=..." @blur="convertYouTubeToEmbed(lesson)" />
                      </label>
                      <label>
                        <span>Embed URL</span>
                        <input v-model="lesson.video.embedUrl" type="text" placeholder="https://..." />
                      </label>
                    </div>
                    <label class="stack top-gap">
                      <span>Upload Video File</span>
                      <input type="file" accept="video/mp4,video/webm,video/ogg,video/quicktime" @change="uploadLessonVideo($event, lesson)" />
                      <small class="field-hint">
                        Uploading a file will save it on the backend and fill the direct video URL automatically.
                      </small>
                    </label>
                    <p v-if="uploadingLessonId === lesson.id" class="upload-status">Uploading video...</p>
                    <label class="stack top-gap">
                      <span>Transcript</span>
                      <textarea v-model="lesson.video.transcript" rows="3"></textarea>
                    </label>
                  </div>

                  <div v-else-if="lesson.type === 'reading'" class="type-panel top-gap">
                    <p class="panel-eyebrow">Reading Lesson</p>
                    <div class="grid three">
                      <label>
                        <span>Supporting File URL</span>
                        <input v-model="lesson.reading.url" type="text" placeholder="/materials/reading-note.pdf or https://..." />
                      </label>
                      <label>
                        <span>File Name</span>
                        <input v-model="lesson.reading.fileName" type="text" placeholder="Reading handout" />
                      </label>
                      <label>
                        <span>File Type</span>
                        <input v-model="lesson.reading.fileType" type="text" placeholder="PDF, DOCX, Web page" />
                      </label>
                    </div>
                    <label class="stack">
                      <span>Guided Reading Body</span>
                      <textarea v-model="lesson.reading.body" rows="7" placeholder="Write the short reading explanation, examples, or model dialogue learners should study here."></textarea>
                      <small class="field-hint">
                        This is the main reading lesson. Course materials are separate downloadable resources.
                      </small>
                    </label>
                  </div>

                  <div v-else-if="lesson.type === 'quiz'" class="type-panel top-gap">
                    <div class="panel-head between compact-head">
                      <div>
                        <p class="panel-eyebrow">Quiz Lesson</p>
                        <h4>{{ lesson.quiz.questions.length }} Question{{ lesson.quiz.questions.length !== 1 ? 's' : '' }}</h4>
                      </div>
                      <button type="button" class="ghost-btn small-btn" @click="addQuizQuestion(lesson)">+ Add Question</button>
                    </div>
                    
                    <label class="stack top-gap">
                      <span>Passing Score (%)</span>
                      <div class="input-with-hint">
                        <input v-model.number="lesson.quiz.passingScore" type="number" min="0" max="100" />
                        <small>Minimum score for quiz to be considered passed</small>
                      </div>
                    </label>

                    <label class="stack top-gap">
                      <span>Time Limit (minutes)</span>
                      <div class="input-with-hint">
                        <input v-model.number="lesson.quiz.timeLimitMinutes" type="number" min="1" max="180" />
                        <small>Learners must submit before the timer ends</small>
                      </div>
                    </label>

                    <div v-if="!lesson.quiz.questions.length" class="empty-panel small-empty top-gap">
                      No questions yet. Click "Add Question" to create your first quiz question.
                    </div>

                    <div v-for="(question, questionIndex) in lesson.quiz.questions" :key="question.id" class="quiz-question-card top-gap">
                      <div class="question-card-header">
                        <div class="question-number-badge">Q{{ questionIndex + 1 }}</div>
                        <div class="question-preview">
                          <strong>{{ question.question || "Type your question..." }}</strong>
                        </div>
                        <button type="button" class="text-btn danger compact" @click="removeQuizQuestion(lesson, questionIndex)" title="Delete question">×</button>
                      </div>

                      <div class="question-card-body">
                        <label class="stack">
                          <span>Question Text</span>
                          <textarea v-model="question.question" rows="2" placeholder="Enter the question..."></textarea>
                        </label>

                        <div class="options-section top-gap">
                          <div class="options-header">
                            <p class="panel-eyebrow">Answer Options</p>
                            <button type="button" class="ghost-btn small-btn" @click="addQuizOption(question)">+ Add Option</button>
                          </div>

                          <div v-if="!question.options.length" class="empty-options">
                            No options yet. Add at least 2 options.
                          </div>

                          <div v-for="(option, optionIndex) in question.options" :key="option.id" class="option-item">
                            <div class="option-content">
                              <div class="option-letter">{{ String.fromCharCode(65 + optionIndex) }}</div>
                              <input 
                                v-model="option.text" 
                                type="text" 
                                class="option-input"
                                :placeholder="`Option ${optionIndex + 1}`"
                              />
                              <label class="correct-toggle">
                                <input 
                                  v-model="option.isCorrect" 
                                  type="checkbox"
                                  @change="selectCorrectOption(question, optionIndex)"
                                />
                                <span :class="{ active: option.isCorrect }">✓ Correct</span>
                              </label>
                              <button type="button" class="text-btn danger compact" @click="removeQuizOption(question, optionIndex)" title="Delete option">×</button>
                            </div>
                          </div>
                        </div>

                        <label class="stack top-gap">
                          <span>Explanation (Optional)</span>
                          <textarea v-model="question.explanation" rows="2" placeholder="Explain why this answer is correct..."></textarea>
                        </label>

                        <div v-if="!getCorrectOption(question)" class="validation-warning top-gap">
                          ⚠️ Please mark one option as correct
                        </div>
                      </div>
                    </div>
                  </div>

                  <label class="stack top-gap">
                    <span>Study Notes Prompt</span>
                    <input v-model="lesson.notesPrompt" type="text" placeholder="Write down 2-3 notes you want to review later." />
                  </label>
                  <label class="checkbox-row compact top-gap">
                    <input v-model="lesson.isPreview" type="checkbox" />
                    <span>Preview lesson</span>
                  </label>
                    </div>

                  <div class="lesson-inline-preview">
                    <div class="lesson-preview-head">
                      <div>
                        <p class="eyebrow">{{ module.title || `Module ${moduleIndex + 1}` }}</p>
                        <h3>{{ lesson.title || "Lesson title" }}</h3>
                      </div>
                      <span class="lesson-type-badge">{{ lesson.type || "lesson" }}</span>
                    </div>

                    <p class="lesson-preview-summary">
                      {{ lesson.shortDescription || lesson.description || "Lesson summary will appear here." }}
                    </p>

                    <div class="preview-meta lesson-preview-meta">
                      <span>{{ lesson.type || "Type" }}</span>
                      <span>{{ lesson.duration || "Duration" }}</span>
                      <span>{{ lesson.status || "Status" }}</span>
                    </div>

                    <div v-if="lesson.type === 'video'" class="preview-section">
                      <h4>Video Lesson</h4>
                      <video
                        v-if="isDirectVideoUrl(lesson.video?.url)"
                        :src="lesson.video.url"
                        class="admin-video-preview"
                        controls
                        playsinline
                        preload="metadata"
                      ></video>
                      <div v-else-if="lesson.video?.embedUrl" class="admin-video-preview">
                        <iframe
                          :src="lesson.video.embedUrl"
                          title="Lesson video preview"
                          width="100%"
                          height="260"
                          frameborder="0"
                          allowfullscreen
                        ></iframe>
                      </div>
                      <p v-else class="preview-muted">Video preview will appear after adding an embed or direct video file.</p>
                      <a v-if="lesson.video?.url" :href="lesson.video.url" target="_blank" rel="noopener" class="preview-resource">
                        Open original video
                      </a>
                      <p v-if="lesson.video?.transcript" class="preview-transcript">
                        <strong>Transcript:</strong> {{ lesson.video.transcript }}
                      </p>
                    </div>

                    <div v-if="lesson.type === 'quiz'" class="preview-section">
                      <h4>Quiz: {{ lesson.title || "Untitled quiz" }}</h4>
                      <div class="quiz-preview-meta">
                        <span>Passing Score: {{ lesson.quiz?.passingScore || 80 }}%</span>
                        <span>Time Limit: {{ lesson.quiz?.timeLimitMinutes || 10 }} min</span>
                        <span>{{ quizQuestions(lesson).length }} question{{ quizQuestions(lesson).length === 1 ? "" : "s" }}</span>
                      </div>
                      <div v-if="quizQuestions(lesson).length" class="quiz-preview-list">
                        <div v-for="(question, questionIndex) in quizQuestions(lesson)" :key="question.id || questionIndex" class="quiz-preview-question">
                          <strong>Question {{ questionIndex + 1 }}: {{ question.question || "Question text will appear here." }}</strong>
                          <ul v-if="question.options?.length">
                            <li v-for="(option, optionIndex) in question.options" :key="option.id || optionIndex">
                              {{ option.text || `Option ${optionIndex + 1}` }}
                            </li>
                          </ul>
                        </div>
                      </div>
                      <p v-else class="preview-muted">Quiz questions will appear here.</p>
                    </div>

                    <div class="preview-section">
                      <h4>Lesson Overview</h4>
                      <p>{{ lesson.description || "Lesson overview will appear here." }}</p>
                    </div>

                    <div v-if="lessonTakeaways(lesson).length" class="preview-section">
                      <h4>Key Takeaways</h4>
                      <ul class="preview-takeaways">
                        <li v-for="item in lessonTakeaways(lesson)" :key="item">{{ item }}</li>
                      </ul>
                    </div>

                    <div v-if="lesson.type === 'reading'" class="preview-section">
                      <h4>Reading Goal</h4>
                      <p>{{ lesson.objective || "Reading goal will appear here." }}</p>
                    </div>

                    <div v-if="lesson.type === 'reading'" class="preview-section">
                      <h4>Guided Reading</h4>
                      <p>{{ lesson.reading?.body || "Reading content will appear here." }}</p>
                    </div>

                    <div v-if="lesson.type === 'reading'" class="preview-section practice-preview">
                      <h4>Practice Task</h4>
                      <p>{{ lesson.content || "Practice task will appear here." }}</p>
                    </div>

                    <div v-if="lesson.type === 'reading' && lesson.reading?.url" class="preview-section">
                      <h4>Supporting Resource</h4>
                      <a :href="lesson.reading.url" target="_blank" rel="noopener" class="preview-resource">
                        <strong>{{ lesson.reading.fileName || "Open reading file" }}</strong>
                        <span>{{ lesson.reading.fileType || "Reading document" }}</span>
                      </a>
                    </div>

                    <div class="preview-section notes-preview">
                      <h4>Study Notes Prompt</h4>
                      <p>{{ lesson.notesPrompt || "Study notes prompt will appear here." }}</p>
                    </div>
                  </div>
                  </div>
                  </div>
                </details>
              </div>
              <div v-else class="empty-panel small-empty">No lessons inside this module yet.</div>
              </div>
            </details>
          </div>
          <div v-else class="empty-panel">No modules yet. Start by adding the first module for this course.</div>
        </article>

        <div class="form-actions sticky-actions">
          <button type="submit" class="primary-btn" :disabled="isSubmitting">
            {{ isSubmitting ? "Saving..." : isEditMode ? "Update Course" : "Create Course" }}
          </button>
          <router-link to="/admin/courses" class="secondary-btn">Cancel</router-link>
        </div>
      </form>

      <aside class="preview-column">
        <article class="panel">
          <p class="eyebrow">Live Preview</p>
          <img :src="previewImage" :alt="form.title || 'Course preview'" class="preview-image" />
          <h2>{{ form.title || "Course title" }}</h2>
          <p>{{ form.description || "Course description preview will appear here." }}</p>
          <div class="preview-meta">
            <span>{{ form.level || "Level" }}</span>
            <span>{{ form.duration || "Duration" }}</span>
            <span>{{ formattedPrice }}</span>
          </div>
        </article>

        <article class="panel">
          <p class="eyebrow">Builder Snapshot</p>
          <div class="snapshot-grid">
            <div><span>Modules</span><strong>{{ moduleCount }}</strong></div>
            <div><span>Total lessons</span><strong>{{ lessonCount }}</strong></div>
            <div><span>Course materials</span><strong>{{ form.materials.length }}</strong></div>
            <div><span>Featured</span><strong>{{ form.isFeatured ? "Yes" : "No" }}</strong></div>
          </div>
        </article>
      </aside>
    </section>

    <!-- Unsaved Changes Confirmation Dialog -->
    <div v-if="showLeaveConfirm" class="modal-overlay" @click.self="cancelLeave">
      <div class="modal-card">
        <div class="modal-head">
          <p class="eyebrow">Unsaved Changes</p>
          <h3>Are you sure you want to leave?</h3>
        </div>
        <div class="modal-body">
          <p>You have unsaved changes in this course. If you leave without saving, your changes will be lost.</p>
        </div>
        <div class="modal-actions">
          <button type="button" class="secondary-btn" @click="cancelLeave">Continue Editing</button>
          <button type="button" class="danger-btn" @click="confirmLeaveWithoutSaving">Leave Without Saving</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import api from "../../api/axios";

const uid = (prefix) => `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
const createMaterial = () => ({ id: uid("material"), name: "", type: "", size: "", url: "", downloadable: true });
const createQuizOption = () => ({ id: uid("option"), text: "", isCorrect: false });
const createQuizQuestion = () => ({ id: uid("question"), question: "", type: "single_choice", options: [createQuizOption(), createQuizOption()], explanation: "" });
const createLesson = (type = "video", order = 1) => ({
  id: uid("lesson"), title: "", slug: "", type, status: "published", duration: "", order,
  thumbnail: "", objective: "", shortDescription: "", description: "", content: "", takeawaysText: "",
  video: { provider: "youtube", url: "", embedUrl: "", transcript: "" },
  reading: { body: "", url: "", fileName: "", fileType: "" }, quiz: { passingScore: 80, timeLimitMinutes: 10, questions: [createQuizQuestion()] },
  notesPrompt: "", isPreview: false,
});
const createModule = (order = 1) => ({ id: uid("module"), title: "", description: "", order, lessons: [createLesson("video", 1)] });
const createPaymentQr = (paymentQr = {}) => ({
  url: paymentQr.url || "",
  fileName: paymentQr.fileName || "",
  mimeType: paymentQr.mimeType || "",
  size: paymentQr.size || 0,
});
const initialForm = () => ({ title: "", description: "", price: 0, image: "", instructor: "", level: "", duration: "", paymentQr: createPaymentQr(), isFeatured: false, materials: [], modules: [createModule(1)] });
const normalizeResource = (resource = {}) => ({ id: resource.id || uid("resource"), name: resource.name || "", type: resource.type || "", size: resource.size || "", url: resource.url || "", downloadable: resource.downloadable !== false });
const normalizeQuestion = (question = {}) => {
  const correctAnswer = String(question.correctAnswer ?? "");
  const options = Array.isArray(question.options) && question.options.length
    ? question.options.map((option) => {
        const optionId = option.id || uid("option");
        const optionText = option.text || option;

        return {
          id: optionId,
          text: optionText,
          isCorrect: Boolean(
            option.isCorrect ||
            optionId === correctAnswer ||
            optionText === correctAnswer
          ),
        };
      })
    : [createQuizOption(), createQuizOption()];

  return {
    id: question.id || uid("question"),
    question: question.question || "",
    type: question.type || "single_choice",
    options,
    explanation: question.explanation || "",
  };
};
const normalizeLesson = (lesson = {}, lessonOrder = 1) => {
  // Convert old assignment lessons to reading lessons
  let lessonType = lesson.type || "video";
  let readingBody = lesson.reading?.body || "";
  
  if (lessonType === "assignment") {
    lessonType = "reading";
    readingBody = lesson.assignment?.instruction || lesson.reading?.body || "";
  }
  
  return {
    id: lesson.id || uid("lesson"), title: lesson.title || "", slug: lesson.slug || "", type: lessonType, status: lesson.status || "published", duration: lesson.duration || "", order: lesson.order || lessonOrder,
    thumbnail: lesson.thumbnail || "", objective: lesson.objective || "", shortDescription: lesson.shortDescription || "", description: lesson.description || "", content: lesson.content || "", takeawaysText: Array.isArray(lesson.keyTakeaways) ? lesson.keyTakeaways.join("\n") : "",
    video: { provider: lesson.video?.provider || "youtube", url: lesson.video?.url || "", embedUrl: lesson.video?.embedUrl || "", transcript: lesson.video?.transcript || "" },
    reading: {
      body: readingBody,
      url: lesson.reading?.url || "",
      fileName: lesson.reading?.fileName || "",
      fileType: lesson.reading?.fileType || "",
    },
    quiz: { passingScore: lesson.quiz?.passingScore || 80, timeLimitMinutes: lesson.quiz?.timeLimitMinutes || 10, questions: Array.isArray(lesson.quiz?.questions) && lesson.quiz.questions.length ? lesson.quiz.questions.map((question) => normalizeQuestion(question)) : [createQuizQuestion()] },
    notesPrompt: lesson.notesPrompt || "", isPreview: Boolean(lesson.isPreview),
  };
};
const normalizeModule = (module = {}, moduleOrder = 1) => ({ id: module.id || uid("module"), title: module.title || "", description: module.description || "", order: module.order || moduleOrder, lessons: Array.isArray(module.lessons) && module.lessons.length ? module.lessons.map((lesson, lessonIndex) => normalizeLesson(lesson, lessonIndex + 1)) : [createLesson("video", 1)] });
const prepareQuestionPayload = (question = {}) => {
  const options = Array.isArray(question.options)
    ? question.options
        .map((option) => ({
          id: option.id || uid("option"),
          text: (option.text || "").trim(),
          isCorrect: Boolean(option.isCorrect),
        }))
        .filter((option) => option.text)
    : [];
  const correctOption = options.find((option) => option.isCorrect);
  
  return {
    id: question.id || uid("question"),
    question: (question.question || "").trim(),
    type: "single_choice",
    options: options.map(({ id, text }) => ({ id, text })),
    correctAnswer: correctOption?.id || null,
    explanation: (question.explanation || "").trim(),
  };
};
const prepareLessonPayload = (lesson = {}, lessonIndex = 1) => ({
  id: lesson.id || uid("lesson"), title: (lesson.title || "").trim(), slug: (lesson.slug || "").trim(), type: lesson.type || "video", status: lesson.status || "published", duration: (lesson.duration || "").trim(), order: Number(lesson.order) || lessonIndex,
  thumbnail: (lesson.thumbnail || "").trim(), objective: (lesson.objective || "").trim(), shortDescription: (lesson.shortDescription || "").trim(), description: (lesson.description || "").trim(), content: (lesson.content || "").trim(), keyTakeaways: (lesson.takeawaysText || "").split("\n").map((item) => item.trim()).filter(Boolean),
  video: lesson.type === "video" ? { provider: (lesson.video?.provider || "youtube").trim(), url: (lesson.video?.url || "").trim(), embedUrl: (lesson.video?.embedUrl || "").trim(), transcript: (lesson.video?.transcript || "").trim() } : undefined,
  reading: lesson.type === "reading" ? {
    body: (lesson.reading?.body || "").trim(),
    url: (lesson.reading?.url || "").trim(),
    fileName: (lesson.reading?.fileName || "").trim(),
    fileType: (lesson.reading?.fileType || "").trim(),
  } : undefined,
  quiz: lesson.type === "quiz" ? { passingScore: Number(lesson.quiz?.passingScore) || 80, timeLimitMinutes: Number(lesson.quiz?.timeLimitMinutes) || 10, questions: Array.isArray(lesson.quiz?.questions) ? lesson.quiz.questions.map((question) => prepareQuestionPayload(question)).filter((question) => question.question) : [] } : undefined,
  notesPrompt: (lesson.notesPrompt || "").trim(), isPreview: Boolean(lesson.isPreview),
});

export default {
  name: "AdminCourseForm",
  data() { 
    return { 
      form: initialForm(), 
      originalForm: JSON.parse(JSON.stringify(initialForm())),
      isSubmitting: false,
      uploadingLessonId: "",
      uploadingMaterialId: "",
      isUploadingPaymentQr: false,
      showLeaveConfirm: false,
      pendingNavigation: null,
    }; 
  },
  computed: {
    isEditMode() { return Boolean(this.$route.params.id); },
    previewImage() { return this.form.image || "/images/courses/course-placeholder.svg"; },
    formattedPrice() { return `${(Number(this.form.price) || 0).toLocaleString()} VND`; },
    moduleCount() { return this.form.modules.length; },
    lessonCount() { return this.form.modules.reduce((total, module) => total + (module.lessons?.length || 0), 0); },
    hasUnsavedChanges() { 
      return JSON.stringify(this.form) !== JSON.stringify(this.originalForm); 
    },
  },
  async created() { 
    if (this.isEditMode) await this.loadCourse();
    // Store the initial form state after loading is complete.
    this.originalForm = JSON.parse(JSON.stringify(this.form));
  },
  beforeRouteLeave(to, from, next) {
    if (this.hasUnsavedChanges && !this.pendingNavigation) {
      this.showLeaveConfirm = true;
      this.pendingNavigation = to;
      return next(false);
    }

    next();
  },
  methods: {
    confirmLeaveWithoutSaving() {
      this.showLeaveConfirm = false;
      if (this.pendingNavigation) {
        this.$router.push(this.pendingNavigation);
        this.pendingNavigation = null;
      }
    },
    cancelLeave() {
      this.showLeaveConfirm = false;
      this.pendingNavigation = null;
    },
    addCourseMaterial() { this.form.materials.push(createMaterial()); }, removeCourseMaterial(index) { this.form.materials.splice(index, 1); },
    addModule() { this.form.modules.push(createModule(this.form.modules.length + 1)); }, removeModule(moduleIndex) { this.form.modules.splice(moduleIndex, 1); },
    addLesson(moduleIndex) { const module = this.form.modules[moduleIndex]; module.lessons.push(createLesson("video", module.lessons.length + 1)); },
    removeLesson(moduleIndex, lessonIndex) { this.form.modules[moduleIndex].lessons.splice(lessonIndex, 1); },
    addQuizQuestion(lesson) { lesson.quiz.questions.push(createQuizQuestion()); }, removeQuizQuestion(lesson, questionIndex) { lesson.quiz.questions.splice(questionIndex, 1); },
    addQuizOption(question) { question.options.push(createQuizOption()); }, removeQuizOption(question, optionIndex) { question.options.splice(optionIndex, 1); },
    selectCorrectOption(question, optionIndex) { question.options = question.options.map((option, index) => ({ ...option, isCorrect: index === optionIndex })); },
    getCorrectOption(question) {
      return question.options?.find((opt) => opt.isCorrect);
    },
    isDirectVideoUrl(url = "") {
      return /\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(url);
    },
    async uploadCourseMaterial(event, material) {
      const file = event.target.files?.[0];
      if (!file) {
        return;
      }

      const formData = new FormData();
      formData.append("material", file);

      try {
        this.uploadingMaterialId = material.id;
        const res = await api.post("/courses/uploads/material", formData);
        const uploadedMaterial = res.data.material || {};

        material.name = uploadedMaterial.name || material.name || file.name;
        material.type = uploadedMaterial.type || material.type || file.type;
        material.size = uploadedMaterial.size || material.size || "";
        material.url = uploadedMaterial.url || material.url || "";
        material.downloadable = uploadedMaterial.downloadable !== false;
      } catch (error) {
        console.error("Error uploading course material:", error);
        alert(error.response?.data?.message || "Unable to upload this material.");
      } finally {
        this.uploadingMaterialId = "";
        event.target.value = "";
      }
    },
    async uploadPaymentQr(event) {
      const file = event.target.files?.[0];
      if (!file) {
        return;
      }

      const formData = new FormData();
      formData.append("paymentQr", file);

      try {
        this.isUploadingPaymentQr = true;
        const res = await api.post("/courses/uploads/payment-qr", formData);
        this.form.paymentQr = createPaymentQr(res.data.paymentQr || {});
      } catch (error) {
        console.error("Error uploading payment QR:", error);
        alert(error.response?.data?.message || "Unable to upload this QR code.");
      } finally {
        this.isUploadingPaymentQr = false;
        event.target.value = "";
      }
    },
    lessonTakeaways(lesson) {
      return (lesson?.takeawaysText || "").split("\n").map((item) => item.trim()).filter(Boolean);
    },
    quizQuestions(lesson) {
      return Array.isArray(lesson?.quiz?.questions) ? lesson.quiz.questions : [];
    },
    async uploadLessonVideo(event, lesson) {
      const file = event.target.files?.[0];
      if (!file) {
        return;
      }

      const formData = new FormData();
      formData.append("video", file);

      try {
        this.uploadingLessonId = lesson.id;
        const res = await api.post("/courses/uploads/video", formData);
        lesson.video.provider = "direct";
        lesson.video.url = res.data.video?.url || "";
        lesson.video.embedUrl = "";
      } catch (error) {
        console.error("Error uploading lesson video:", error);
        alert(error.response?.data?.message || "Unable to upload this video.");
      } finally {
        this.uploadingLessonId = "";
        event.target.value = "";
      }
    },
    async loadCourse() {
      try {
        const res = await api.get(`/courses/${this.$route.params.id}`); const course = res.data || {};
        this.form = {
          title: course.title || "", description: course.description || "", price: course.price || 0, image: course.image || "", instructor: course.instructor || "", level: course.level || "", duration: course.duration || "", paymentQr: createPaymentQr(course.paymentQr), isFeatured: Boolean(course.isFeatured),
          materials: Array.isArray(course.materials) ? course.materials.map((material) => normalizeResource(material)) : [],
          modules: Array.isArray(course.modules) && course.modules.length ? course.modules.map((module, moduleIndex) => normalizeModule(module, moduleIndex + 1)) : [createModule(1)],
        };
      } catch (error) {
        console.error("Error loading course for edit:", error); alert(error.response?.data?.message || "Unable to load this course."); this.$router.push("/admin/courses");
      }
    },
    buildPayload() {
      return {
        title: this.form.title.trim(), description: this.form.description.trim(), price: Number(this.form.price) || 0, image: this.form.image.trim(), instructor: this.form.instructor.trim(), level: this.form.level.trim(), duration: this.form.duration.trim(), paymentQr: createPaymentQr(this.form.paymentQr), isFeatured: Boolean(this.form.isFeatured),
        materials: this.form.materials.map((material) => ({ id: material.id || uid("material"), name: (material.name || "").trim(), type: (material.type || "").trim(), size: (material.size || "").trim(), url: (material.url || "").trim(), downloadable: material.downloadable !== false })).filter((material) => material.name || material.url),
        modules: this.form.modules.map((module, moduleIndex) => ({ id: module.id || uid("module"), title: (module.title || "").trim(), description: (module.description || "").trim(), order: Number(module.order) || moduleIndex + 1, lessons: Array.isArray(module.lessons) ? module.lessons.map((lesson, lessonIndex) => prepareLessonPayload(lesson, lessonIndex + 1)).filter((lesson) => lesson.title) : [] })).filter((module) => module.title),
      };
    },
    validateModuleQuizzes(payload) {
      for (const [moduleIndex, module] of (payload.modules || []).entries()) {
        const lessons = module.lessons || [];
        if (!lessons.length) {
          return `Module ${moduleIndex + 1} needs at least one lesson.`;
        }

        const finalLesson = lessons[lessons.length - 1];
        if (finalLesson.type !== "quiz") {
          return `Module ${moduleIndex + 1} must end with a quiz lesson.`;
        }

        const earlyQuiz = lessons.find(
          (lesson, lessonIndex) => lesson.type === "quiz" && lessonIndex !== lessons.length - 1
        );
        if (earlyQuiz) {
          return `Module ${moduleIndex + 1} can only have a quiz as the final lesson.`;
        }

        if (Number(finalLesson.quiz?.passingScore) < 80) {
          return `Module ${moduleIndex + 1} quiz passing score must be at least 80%.`;
        }

        for (const [lessonIndex, lesson] of lessons.entries()) {
          if (lesson.type !== "quiz") {
            continue;
          }

          const questions = lesson.quiz?.questions || [];

          for (const [questionIndex, question] of questions.entries()) {
            if (question.options.length < 2) {
              return `Module ${moduleIndex + 1}, lesson ${lessonIndex + 1}, question ${questionIndex + 1} needs at least 2 answer options.`;
            }

            if (!question.correctAnswer || !question.options.some((option) => option.id === question.correctAnswer)) {
              return `Module ${moduleIndex + 1}, lesson ${lessonIndex + 1}, question ${questionIndex + 1} needs one correct answer.`;
            }
          }
        }
      }

      return null;
    },
    async saveCourse() {
      try {
        this.isSubmitting = true; const payload = this.buildPayload();
        const validationMessage = this.validateModuleQuizzes(payload);
        if (validationMessage) {
          alert(validationMessage);
          return;
        }
        if (this.isEditMode) await api.put(`/courses/${this.$route.params.id}`, payload); else await api.post("/courses", payload);
        // Reset the original form state after a successful save.
        this.originalForm = JSON.parse(JSON.stringify(this.form));
        this.$router.push("/admin/courses");
      } catch (error) {
        console.error("Error saving course:", error); alert(error.response?.data?.message || "Unable to save this course.");
      } finally { this.isSubmitting = false; }
    },
    convertYouTubeToEmbed(lesson) {
      if (!lesson.video?.url || !lesson.video.url.trim()) {
        lesson.video.embedUrl = "";
        return;
      }
      
      const url = lesson.video.url.trim();
      let videoId = null;
      
      // Extract video ID from different YouTube URL formats
      const patterns = [
        /(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\n?#]+)/,  // youtube.com/watch?v=ID or youtu.be/ID
        /youtube\.com\/embed\/([^&\n?#]+)/,  // youtube.com/embed/ID
        /^([a-zA-Z0-9_-]{11})$/  // Just the ID
      ];
      
      for (let pattern of patterns) {
        const match = url.match(pattern);
        if (match) {
          videoId = match[1];
          break;
        }
      }
      
      if (videoId) {
        lesson.video.provider = lesson.video.provider || "youtube";
        lesson.video.embedUrl = `https://www.youtube-nocookie.com/embed/${videoId}`;
      } else if (/\.(mp4|webm|ogg)(\?.*)?$/i.test(url)) {
        lesson.video.provider = lesson.video.provider || "direct";
        lesson.video.embedUrl = "";
      } else {
        lesson.video.embedUrl = "";
        console.warn("Could not extract YouTube video ID from URL");
      }
    },
  },
};
</script>

<style scoped>
.admin-form-page { min-height: 100vh; padding: 44px 24px 88px; background: radial-gradient(circle at top left, rgba(255, 119, 182, 0.12), transparent 22%), linear-gradient(180deg, #fff9fc 0%, #fff4f8 100%); }
.page-hero, .builder-shell { max-width: 1560px; margin: 0 auto; }
.page-hero { display: flex; justify-content: space-between; gap: 24px; align-items: end; margin-bottom: 28px; }
.eyebrow, .panel-eyebrow { margin: 0 0 12px; text-transform: uppercase; letter-spacing: 0.18em; font-size: 12px; font-weight: 700; color: #cf4d88; }
.page-hero h1, .panel h2, .module-card h3, .lesson-card h4, .nested-card h5 { margin: 0; color: #4f1d35; line-height: 1.18; }
.page-hero p:last-child, .panel-copy, label span, .empty-panel { color: #6f5965; line-height: 1.68; }
.field-hint,
.upload-status { color: #8a6b79; font-size: 13px; }
.upload-status { margin: 10px 0 0; font-weight: 700; }
.builder-shell { display: grid; grid-template-columns: minmax(0, 1fr); gap: 28px; align-items: start; }
.builder-form, .preview-column, .stack, .stack-list { display: grid; gap: 18px; }
.panel, .module-card, .lesson-card, .nested-card, .empty-panel { background: rgba(255,255,255,0.96); border: 1px solid rgba(255,116,177,0.12); border-radius: 24px; box-shadow: 0 14px 34px rgba(167,54,110,0.07); }
.panel, .module-card, .lesson-card, .nested-card { padding: 24px; }
.panel { padding: 26px; }
.module-accordion,
.lesson-accordion {
  padding: 0;
  overflow: hidden;
}
.panel-head { display: flex; gap: 16px; align-items: start; margin-bottom: 18px; }
.between { justify-content: space-between; } .compact-head { margin-bottom: 12px; } .top-gap { margin-top: 16px; } .small-gap { gap: 10px; }
.accordion-summary {
  list-style: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 20px 22px;
}
.accordion-summary::-webkit-details-marker { display: none; }
.accordion-body {
  padding: 0 22px 22px;
  border-top: 1px solid rgba(255,116,177,0.1);
}
.summary-copy {
  display: grid;
  gap: 6px;
}
.summary-meta {
  margin: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
  color: #876b7a;
  font-size: 13px;
}
.summary-caret {
  flex-shrink: 0;
  padding: 8px 12px;
  border-radius: 999px;
  background: #fff3f8;
  color: #a32463;
  font-size: 12px;
  font-weight: 700;
}
.module-accordion[open] .summary-caret,
.lesson-accordion[open] .summary-caret {
  background: #ffe5f1;
}
.module-summary {
  background: linear-gradient(180deg, rgba(255,255,255,0.96) 0%, rgba(255,248,251,0.96) 100%);
}
.lesson-summary {
  background: linear-gradient(180deg, rgba(255,255,255,0.96) 0%, rgba(255,251,253,0.96) 100%);
}
.section-actions {
  justify-content: flex-end;
}
.grid { display: grid; gap: 16px; } .grid.two { grid-template-columns: repeat(2, minmax(0,1fr)); } .grid.three { grid-template-columns: repeat(3, minmax(0,1fr)); } .grid.four { grid-template-columns: repeat(4, minmax(0,1fr)); }
label { display: grid; gap: 8px; }
label span { font-size: 13px; font-weight: 600; color: #7a5f6f; }
input, textarea, select { width: 100%; box-sizing: border-box; border: 1px solid #edd7e2; background: #fffdfd; border-radius: 14px; padding: 13px 15px; font: inherit; color: #4f1d35; transition: border-color 0.2s ease, box-shadow 0.2s ease, background 0.2s ease; }
input:focus, textarea:focus, select:focus { border-color: rgba(255, 77, 166, 0.42); box-shadow: 0 0 0 4px rgba(255, 77, 166, 0.08); background: #ffffff; outline: none; }
textarea { resize: vertical; }
.checkbox-row { display: inline-grid; grid-template-columns: auto 1fr; align-items: center; gap: 10px; } .checkbox-row input { width: 18px; height: 18px; margin: 0; } .compact { gap: 8px; }
.type-panel, .small-empty { border: 1px solid #f0dce6; border-radius: 18px; padding: 18px; background: linear-gradient(180deg, #fffdfd 0%, #fff8fb 100%); }
.payment-qr-panel h3 {
  margin: 0;
  color: #4f1d35;
}
.payment-qr-grid {
  display: grid;
  grid-template-columns: 180px minmax(0, 1fr);
  gap: 18px;
  align-items: start;
}
.payment-qr-preview {
  min-height: 180px;
  border: 1px dashed #efcfe0;
  border-radius: 18px;
  background: #fff;
  display: grid;
  place-items: center;
  overflow: hidden;
  text-align: center;
  color: #8a6b79;
  padding: 16px;
}
.payment-qr-preview img {
  width: 100%;
  height: 100%;
  max-height: 180px;
  object-fit: contain;
}
.payment-qr-preview div {
  display: grid;
  gap: 6px;
}
.payment-qr-preview strong {
  color: #5b2140;
}
.lesson-accordion[open] {
  overflow: visible;
}
.lesson-edit-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(420px, 0.9fr);
  gap: 28px;
  align-items: start;
}
.lesson-edit-fields {
  min-width: 0;
}
.lesson-edit-fields > .top-gap:first-child {
  margin-top: 0;
}
.lesson-edit-fields .grid.four,
.lesson-edit-fields .grid.three {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}
.row-actions, .hero-actions, .form-actions { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; }
.primary-btn, .secondary-btn, .ghost-btn, .text-btn { min-height: 44px; padding: 0 18px; border-radius: 999px; border: none; text-decoration: none; font-weight: 700; display: inline-flex; align-items: center; justify-content: center; cursor: pointer; }
.primary-btn { color: #fff; background: linear-gradient(135deg, #ff4da6, #ff86c5); } .secondary-btn, .ghost-btn { color: #a32463; background: #fff0f7; } .text-btn { color: #a32463; background: transparent; min-height: auto; padding: 0; } .danger { color: #cc356d; } .small-btn { min-height: 38px; padding: 0 14px; font-size: 13px; }
.secondary-btn, .ghost-btn { border: 1px solid rgba(255, 77, 166, 0.08); }
.empty-panel { padding: 18px 20px; color: #7f6574; background: rgba(255,255,255,0.75); border-style: dashed; }
.module-card { background: linear-gradient(180deg, #fffdfd 0%, #fff9fb 100%); border-color: rgba(255,116,177,0.16); }
.lesson-card { background: linear-gradient(180deg, #ffffff 0%, #fffbfd 100%); border-color: rgba(255,116,177,0.1); }
.nested-card { background: #fffdfd; border-color: rgba(255,116,177,0.1); border-radius: 18px; }
.lesson-type-badge, .preview-meta span { padding: 8px 12px; border-radius: 999px; background: #fff0f7; color: #8d5d74; font-size: 12px; font-weight: 700; text-transform: capitalize; }
.option-row { display: grid; grid-template-columns: minmax(0,1fr) auto auto; gap: 12px; align-items: end; } .option-check { padding-bottom: 8px; }
.preview-column { position: static; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 18px; } .preview-image { width: 100%; height: 240px; object-fit: cover; border-radius: 20px; background: #fde8f2; margin-bottom: 18px; }
.preview-meta, .snapshot-grid { display: grid; gap: 12px; } .preview-meta { grid-template-columns: repeat(3, minmax(0,1fr)); margin-top: 16px; } .snapshot-grid { grid-template-columns: repeat(2, minmax(0,1fr)); } .snapshot-grid div { background: #fff8fb; border: 1px solid #f2dbe6; border-radius: 18px; padding: 16px; display: grid; gap: 6px; } .snapshot-grid strong { color: #5b2140; font-size: 24px; }
.lesson-inline-preview {
  display: grid;
  gap: 16px;
  position: sticky;
  top: 112px;
  max-height: calc(100vh - 136px);
  overflow: auto;
  padding: 22px;
  border: 1px solid #f0dce6;
  border-radius: 22px;
  background: #fff;
  box-shadow: 0 12px 26px rgba(167,54,110,0.06);
}
.lesson-preview-head {
  display: flex;
  justify-content: space-between;
  gap: 14px;
  align-items: start;
}
.lesson-preview-head h3 {
  margin: 0;
  color: #4f1d35;
  font-size: 28px;
  line-height: 1.18;
}
.lesson-preview-summary,
.preview-muted,
.preview-section p,
.preview-transcript {
  margin: 0;
  color: #6f5965;
  line-height: 1.6;
}
.lesson-preview-meta {
  margin-top: 0;
}
.preview-section {
  display: grid;
  gap: 10px;
  padding: 16px;
  border: 1px solid #f0dce6;
  border-radius: 18px;
  background: linear-gradient(180deg, #fffdfd 0%, #fff8fb 100%);
}
.practice-preview {
  background: linear-gradient(180deg, #fffdf7 0%, #fffaf2 100%);
  border-color: rgba(230, 165, 75, 0.22);
}
.preview-section h4 {
  margin: 0;
  color: #4f1d35;
  font-size: 18px;
}
.preview-takeaways,
.quiz-preview-question ul {
  margin: 0;
  padding-left: 18px;
  color: #6f5965;
  line-height: 1.7;
}
.preview-resource {
  display: grid;
  gap: 4px;
  padding: 13px 14px;
  border: 1px solid #f0dce6;
  border-radius: 14px;
  color: #a32463;
  background: #fff;
  text-decoration: none;
}
.preview-resource span {
  color: #8d6d7d;
  font-size: 13px;
}
.admin-video-preview {
  width: 100%;
  border: 0;
  border-radius: 16px;
  background: #3b1d2d;
  overflow: hidden;
}
video.admin-video-preview {
  display: block;
  max-height: 260px;
}
.quiz-preview-meta {
  display: grid;
  gap: 8px;
}
.quiz-preview-meta span {
  padding: 10px 12px;
  border-radius: 999px;
  background: #fff0f7;
  color: #8d5d74;
  font-size: 12px;
  font-weight: 700;
}
.quiz-preview-list {
  display: grid;
  gap: 12px;
}
.quiz-preview-question {
  display: grid;
  gap: 8px;
  padding: 12px;
  border-radius: 14px;
  background: #fff;
  border: 1px solid rgba(255, 116, 177, 0.12);
}
.quiz-preview-question strong {
  color: #4f1d35;
  line-height: 1.45;
}
.notes-preview {
  background: #fff9fc;
}
.sticky-actions { position: sticky; bottom: 18px; padding: 16px 18px; border-radius: 20px; background: rgba(255,255,255,0.92); backdrop-filter: blur(10px); border: 1px solid rgba(255,116,177,0.12); box-shadow: 0 16px 30px rgba(167,54,110,0.08); }

/* Modal Styles */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  animation: fadeIn 0.2s ease-in;
}

.modal-card {
  background: white;
  border-radius: 24px;
  padding: 32px;
  max-width: 500px;
  width: 90%;
  box-shadow: 0 24px 60px rgba(167, 54, 110, 0.2);
  animation: slideUp 0.3s ease-out;
}

.modal-head {
  margin-bottom: 20px;
}

.modal-head .eyebrow {
  margin: 0 0 8px;
}

.modal-head h3 {
  margin: 0;
  color: #4f1d35;
  font-size: 24px;
}

.modal-body {
  margin-bottom: 28px;
  color: #6f5965;
  line-height: 1.6;
}

.modal-body p {
  margin: 0;
}

.modal-actions {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
}

.modal-actions button {
  min-height: 44px;
  padding: 0 18px;
  border-radius: 999px;
  border: none;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s ease;
}

.modal-actions .secondary-btn {
  background: #fff0f7;
  color: #a32463;
}

.modal-actions .secondary-btn:hover {
  background: #ffe0f0;
}

.modal-actions .danger-btn {
  background: #ff6b9d;
  color: white;
}

.modal-actions .danger-btn:hover {
  background: #ff4d88;
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@keyframes slideUp {
  from {
    transform: translateY(20px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

/* Quiz Form Improvements */
.quiz-question-card {
  background: white;
  border: 2px solid rgba(255, 116, 177, 0.1);
  border-radius: 16px;
  overflow: hidden;
}

.question-card-header {
  display: flex;
  gap: 12px;
  align-items: start;
  padding: 14px 16px;
  background: #fef5f9;
  border-bottom: 1px solid rgba(255, 116, 177, 0.12);
}

.question-number-badge {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 32px;
  height: 32px;
  border-radius: 50%;
  background: linear-gradient(135deg, #ff4da6, #ff86c5);
  color: white;
  font-weight: 700;
  font-size: 12px;
  flex-shrink: 0;
}

.question-preview {
  flex: 1;
}

.question-preview strong {
  display: block;
  color: #4f1d35;
  font-size: 14px;
  line-height: 1.4;
  max-height: 2.8em;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.question-card-body {
  padding: 20px;
}

.options-section {
  background: #fef5f9;
  padding: 16px;
  border-radius: 12px;
}

.options-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 14px;
}

.options-header .panel-eyebrow {
  margin: 0;
}

.empty-options {
  padding: 16px;
  text-align: center;
  color: #8d6d7d;
  font-size: 13px;
  background: white;
  border-radius: 8px;
  border: 1px dashed rgba(255, 116, 177, 0.2);
}

.option-item {
  display: grid;
  gap: 8px;
  margin-bottom: 10px;
}

.option-item:last-child {
  margin-bottom: 0;
}

.option-content {
  display: flex;
  gap: 10px;
  align-items: center;
  padding: 12px;
  background: white;
  border-radius: 10px;
  border: 1px solid rgba(255, 116, 177, 0.08);
}

.option-letter {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 32px;
  height: 32px;
  border-radius: 6px;
  background: #f0f0f0;
  color: #4f1d35;
  font-weight: 700;
  font-size: 12px;
  flex-shrink: 0;
}

.option-input {
  flex: 1;
  padding: 8px 12px !important;
  border: none !important;
  background: transparent !important;
  font-size: 14px;
}

.option-input::placeholder {
  color: #ccc;
}

.correct-toggle {
  display: flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  padding: 6px 10px;
  border-radius: 6px;
  background: #f9f9f9;
  transition: all 0.2s ease;
  flex-shrink: 0;
  border: 1px solid transparent;
}

.correct-toggle:hover {
  background: #fff0f7;
  border-color: #ffb3d9;
}

.correct-toggle input[type="checkbox"] {
  cursor: pointer;
  accent-color: #22863a;
  width: 16px;
  height: 16px;
}

.correct-toggle span {
  font-size: 13px;
  font-weight: 600;
  color: #816876;
  transition: color 0.2s ease;
}

.correct-toggle span.active {
  color: #22863a;
}

.validation-warning {
  padding: 12px 14px;
  background: #fff8e6;
  border-left: 3px solid #ff9800;
  border-radius: 6px;
  color: #8b5a00;
  font-size: 13px;
  font-weight: 500;
}

.input-with-hint {
  display: grid;
  gap: 4px;
}

.input-with-hint small {
  color: #8d6d7d;
  font-size: 12px;
}

@media (max-width: 1180px) { .builder-shell { grid-template-columns: 1fr; } .preview-column, .lesson-inline-preview { position: static; max-height: none; } }
@media (max-width: 980px) { .page-hero, .grid.two, .grid.three, .grid.four, .lesson-edit-layout, .lesson-edit-fields .grid.four, .lesson-edit-fields .grid.three, .payment-qr-grid, .snapshot-grid, .preview-meta, .option-row { grid-template-columns: 1fr; display: grid; } .page-hero { align-items: start; } .accordion-summary { padding: 18px; } .accordion-body { padding: 0 18px 18px; } .summary-meta { gap: 8px; } }
</style>
