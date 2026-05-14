const resourceSchemaDefaults = (resource) => ({
  id: resource.id,
  name: resource.name,
  type: resource.type,
  size: resource.size,
  url: resource.url,
  downloadable: resource.downloadable ?? true,
});

const slugify = (value = "") =>
  normalizeCourseTitle(value)
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-");

const defaultTakeaways = (lesson) => [
  lesson.objective || `Understand the main idea behind ${lesson.title}.`,
  `Review the core ${String(lesson.type || "lesson").toLowerCase()} points from this section.`,
  "Review the lesson notes and course materials before moving on.",
];

const defaultVideoLesson = {
  provider: "youtube",
  url: "https://www.youtube.com/watch?v=6p9Il_j0zjc",
  embedUrl: "https://www.youtube-nocookie.com/embed/6p9Il_j0zjc",
  transcript:
    "Use the video player to review pronunciation, basic phrases, listening practice, and beginner Japanese patterns. Pause after each example and repeat aloud before moving to the next section.",
};

const lessonVideoDefaults = {
  "alphabet-foundation": {
    ...defaultVideoLesson,
    embedUrl: "https://www.youtube-nocookie.com/embed/6p9Il_j0zjc?start=0",
    transcript:
      "Focus on Japanese sounds, mouth position, and repeat-after-me pronunciation. Write the kana as you listen so the sound and shape connect.",
  },
  "greetings-roleplay": {
    ...defaultVideoLesson,
    embedUrl: "https://www.youtube-nocookie.com/embed/6p9Il_j0zjc?start=1220",
    transcript:
      "Listen for greeting phrases, pause after each exchange, then answer aloud as if you are speaking with another learner.",
  },
  introductions: {
    ...defaultVideoLesson,
    embedUrl: "https://www.youtube-nocookie.com/embed/6p9Il_j0zjc?start=1730",
    transcript:
      "Practice saying your name, country, and basic self-introduction details. Repeat each model sentence until the rhythm feels natural.",
  },
  "asking-questions": {
    ...defaultVideoLesson,
    embedUrl: "https://www.youtube-nocookie.com/embed/6p9Il_j0zjc?start=2470",
    transcript:
      "Pay attention to question intonation and the sentence-ending patterns. Build three short questions from the examples after watching.",
  },
  "speaking-speed": {
    ...defaultVideoLesson,
    embedUrl: "https://www.youtube-nocookie.com/embed/6p9Il_j0zjc?start=3100",
    transcript:
      "Shadow the speaker in short chunks. Start slowly, then repeat at normal speed to improve flow and confidence.",
  },
  "travel-situations": {
    ...defaultVideoLesson,
    embedUrl: "https://www.youtube-nocookie.com/embed/6p9Il_j0zjc?start=3660",
    transcript:
      "Use the travel examples as speaking prompts. After each phrase, imagine the place where you would use it and answer aloud.",
  },
  "basic-sentence-order": {
    ...defaultVideoLesson,
    embedUrl: "https://www.youtube-nocookie.com/embed/6p9Il_j0zjc?start=1980",
    transcript:
      "Watch for sentence pattern examples and write one subject, one object, and one verb sentence from the model.",
  },
  "desu-masu-forms": {
    ...defaultVideoLesson,
    embedUrl: "https://www.youtube-nocookie.com/embed/6p9Il_j0zjc?start=2260",
    transcript:
      "Repeat the polite sentence endings and notice when the speaker uses desu or masu. Create two polite sentences after watching.",
  },
  "kanji-radicals": {
    ...defaultVideoLesson,
    embedUrl: "https://www.youtube-nocookie.com/embed/6p9Il_j0zjc?start=4200",
    transcript:
      "Use the video as listening warm-up, then connect the examples to the radical memory strategy in the lesson notes.",
  },
};

const buildDistractor = (lesson, variant) => {
  const title = lesson.title || "this lesson";

  if (variant === 1) {
    return `Skip ${title} and move directly into the next lesson without review.`;
  }

  if (variant === 2) {
    return `Ignore the lesson objective and focus only on memorizing isolated terms.`;
  }

  return `Treat the quiz as optional even when key concepts are still unclear.`;
};

const buildDefaultQuiz = (lesson) => ({
  passingScore: 80,
  timeLimitMinutes: 10,
  questions: [
    {
      id: `${lesson.id}-q1`,
      question: `Which statement best matches the objective of "${lesson.title}"?`,
      type: "single_choice",
      options: [
        { id: "a", text: lesson.objective || "Review the lesson objective" },
        { id: "b", text: "Skip directly to the next module without review" },
        { id: "c", text: "Ignore the lesson objective" },
      ],
      correctAnswer: "a",
      explanation: "The lesson objective highlights the core focus learners should achieve.",
    },
    {
      id: `${lesson.id}-q2`,
      question: `According to the key ideas in "${lesson.title}", what should the learner do next?`,
      type: "single_choice",
      options: [
        { id: "a", text: lesson.keyTakeaways?.[1] || `Review the core points from ${lesson.title}.` },
        { id: "b", text: buildDistractor(lesson, 1) },
        { id: "c", text: buildDistractor(lesson, 2) },
        { id: "d", text: buildDistractor(lesson, 3) },
      ],
      correctAnswer: "a",
      explanation: "A good next step is to review the lesson's main concept before continuing.",
    },
    {
      id: `${lesson.id}-q3`,
      question: `Why should learners review the materials for "${lesson.title}"?`,
      type: "single_choice",
      options: [
        { id: "a", text: "To reinforce the key concepts and improve retention." },
        { id: "b", text: "To replace the lesson content entirely." },
        { id: "c", text: "To let learners skip the quiz section." },
        { id: "d", text: "To avoid practicing the main objective." },
      ],
      correctAnswer: "a",
      explanation: "Course materials help deepen understanding and support review after the lesson.",
    },
  ],
});

const enrichLesson = (lesson, module, index) => {
  const { resources, ...lessonWithoutResources } = lesson;
  const normalizedType = String(lesson.type || "reading").toLowerCase();
  const lessonId = lesson.id || slugify(lesson.title || `lesson-${index + 1}`);
  const defaultVideo = lessonVideoDefaults[lessonId] || defaultVideoLesson;
  const shortDescription = lesson.shortDescription || lesson.description || lesson.objective || "Lesson overview";
  const content = lesson.content || lesson.description || lesson.objective || "Lesson notes will appear here.";

  return {
    ...lessonWithoutResources,
    id: lessonId,
    slug: lesson.slug || slugify(lesson.title || lessonId),
    type: normalizedType,
    status: lesson.status || "published",
    order: lesson.order ?? index + 1,
    shortDescription,
    description: lesson.description || shortDescription,
    content,
    keyTakeaways: lesson.keyTakeaways?.length ? lesson.keyTakeaways : defaultTakeaways(lesson),
    notesPrompt:
      lesson.notesPrompt || `Write down 2-3 notes from ${lesson.title} that you want to remember later.`,
    video:
      normalizedType === "video"
        ? (() => {
            const hasCustomUrl = Boolean(lesson.video?.url);
            const isDirectUpload = lesson.video?.provider === "direct" || lesson.video?.url?.includes("/uploads/videos/");

            return {
              provider: lesson.video?.provider || defaultVideo.provider,
              url: lesson.video?.url || defaultVideo.url,
              embedUrl: isDirectUpload || hasCustomUrl ? lesson.video?.embedUrl || "" : defaultVideo.embedUrl,
              transcript: lesson.video?.transcript || defaultVideo.transcript,
            };
          })()
        : lesson.video || null,
    reading:
      normalizedType === "reading"
        ? {
            body: lesson.reading?.body || content,
            url: lesson.reading?.url || "",
            fileName: lesson.reading?.fileName || "",
            fileType: lesson.reading?.fileType || "",
          }
        : lesson.reading || null,
    quiz:
      normalizedType === "quiz"
        ? lesson.quiz?.questions?.length
          ? {
              timeLimitMinutes: Number(lesson.quiz.timeLimitMinutes) || 10,
              passingScore: Number(lesson.quiz.passingScore) || 80,
              questions: lesson.quiz.questions,
            }
          : buildDefaultQuiz({ ...lesson, id: lessonId })
        : lesson.quiz || null,
    assignment:
      normalizedType === "assignment"
        ? {
            instruction:
              lesson.assignment?.instruction ||
              `Complete the task for ${lesson.title} and submit your work for review.`,
            submissionType: lesson.assignment?.submissionType || "text_or_file",
          }
        : lesson.assignment || null,
    moduleId: module.id,
    moduleTitle: module.title,
  };
};

const enrichModules = (modules = []) =>
  modules.map((module, moduleIndex) => ({
    ...module,
    id: module.id || slugify(module.title || `module-${moduleIndex + 1}`),
    description:
      module.description ||
      `Work through the lessons in ${module.title} to build stronger retention and course progress.`,
    order: module.order ?? moduleIndex + 1,
    lessons: (module.lessons || []).map((lesson, lessonIndex) =>
      enrichLesson(lesson, module, lessonIndex)
    ),
  }));

const courseImageMap = {
  "japanese-speaking.jpg": "/images/courses/japanese-speaking.jpg",
  "n5-grammar.jpg": "/images/courses/n5-grammar.jpg",
  "kanji-basic.jpg": "/images/courses/kanji-basic.jpg",
  "japanese communication": "/images/courses/japanese-speaking.jpg",
  "n5 grammar": "/images/courses/n5-grammar.jpg",
  "basic kanji": "/images/courses/kanji-basic.jpg",
  "tieng nhat giao tiep": "/images/courses/japanese-speaking.jpg",
  "ngu phap n5": "/images/courses/n5-grammar.jpg",
  "kanji can ban": "/images/courses/kanji-basic.jpg",
};

const courseTemplates = {
  "tieng nhat giao tiep": {
    instructor: "Aiko Tanaka",
    level: "Beginner to Intermediate",
    duration: "24 hours",
    isFeatured: true,
    materials: [
      resourceSchemaDefaults({
        id: "japanese-communication-roadmap",
        name: "Japanese Communication Roadmap",
        type: "PDF",
        size: "1.6 KB",
        url: "/materials/japanese-communication-roadmap.pdf",
      }),
      resourceSchemaDefaults({
        id: "daily-conversation-phrasebook",
        name: "Daily Conversation Phrasebook",
        type: "PDF",
        size: "1.5 KB",
        url: "/materials/daily-conversation-phrasebook.pdf",
      }),
      resourceSchemaDefaults({
        id: "communication-vocabulary-tracker",
        name: "Communication Vocabulary Tracker",
        type: "XLSX",
        size: "6.6 KB",
        url: "/materials/communication-vocabulary-tracker.xlsx",
      }),
      resourceSchemaDefaults({
        id: "communication-roleplay-pack",
        name: "Communication Role-play Pack",
        type: "ZIP",
        size: "1.2 KB",
        url: "/materials/communication-roleplay-pack.zip",
      }),
      resourceSchemaDefaults({
        id: "listening-speaking-practice-checklist",
        name: "Listening and Speaking Practice Checklist",
        type: "PDF",
        size: "1.2 KB",
        url: "/materials/listening-speaking-practice-checklist.pdf",
      }),
    ],
    modules: [
      {
        id: "core-basics",
        title: "Module 1: Core Basics",
        lessons: [
          {
            id: "alphabet-foundation",
            title: "Alphabet and Pronunciation",
            type: "Video",
            duration: "18 min",
            objective: "Understand hiragana sounds and core pronunciation rules.",
            description: "A guided introduction to the Japanese sound system with repeat-after-me practice.",
            content: "Lesson notes for alphabet and pronunciation practice.",
          },
          {
            id: "survival-phrases",
            title: "Essential Survival Phrases",
            type: "Reading",
            duration: "12 min",
            objective: "Use greetings, thanks, and polite everyday phrases naturally.",
            description: "A compact reading lesson covering high-frequency phrases and usage notes.",
            content: "Reading notes and phrase references for everyday survival phrases.",
          },
          {
            id: "greetings-roleplay",
            title: "Greetings Roleplay",
            type: "Video",
            duration: "22 min",
            objective: "Apply greetings in short roleplay situations with polite responses.",
            description: "A scenario-based lesson with speaking prompts and repetition drills.",
            content: "Roleplay prompts and speaking checkpoints for greeting practice.",
          },
          {
            id: "quick-check-1",
            title: "Quick Check 1",
            type: "Quiz",
            duration: "10 min",
            objective: "Review the first four lessons through a short knowledge check.",
            description: "A lesson-end quiz that tests phrase recognition and simple responses.",
            content: "Quiz instructions and review summary.",
          },
        ],
      },
      {
        id: "daily-conversations",
        title: "Module 2: Daily Conversations",
        lessons: [
          {
            id: "introductions",
            title: "Introducing Yourself",
            type: "Video",
            duration: "19 min",
            objective: "Introduce yourself with name, country, and simple personal details.",
            description: "A structured speaking lesson with sentence patterns for meeting new people.",
            content: "Sentence patterns and guided practice for self-introductions.",
          },
          {
            id: "asking-questions",
            title: "Asking Basic Questions",
            type: "Video",
            duration: "21 min",
            objective: "Ask simple questions about identity, location, and preferences.",
            description: "Learn how to ask and answer basic questions in natural exchanges.",
            content: "Question patterns and examples for practical conversation.",
          },
          {
            id: "shopping-talk",
            title: "Shopping Conversation",
            type: "Reading",
            duration: "15 min",
            objective: "Navigate a simple purchase and ask about items and prices.",
            description: "A situational reading lesson with useful dialogue patterns.",
            content: "Shopping vocabulary and reading practice notes.",
          },
          {
            id: "listening-checkpoint",
            title: "Listening Checkpoint",
            type: "Quiz",
            duration: "14 min",
            objective: "Test listening comprehension across recent conversation topics.",
            description: "A checkpoint quiz focused on understanding practical Japanese in context.",
            content: "Listening checkpoint instructions and answer workflow.",
          },
        ],
      },
      {
        id: "confidence-builders",
        title: "Module 3: Confidence Builders",
        lessons: [
          {
            id: "speaking-speed",
            title: "Speaking with Better Flow",
            type: "Video",
            duration: "16 min",
            objective: "Improve natural pacing and confidence in short conversations.",
            description: "Focused speaking drills to reduce hesitation and make responses smoother.",
            content: "Shadowing and pacing drills for smoother speaking.",
          },
          {
            id: "travel-situations",
            title: "Travel Situations",
            type: "Video",
            duration: "24 min",
            objective: "Use practical Japanese for transport, hotels, and travel questions.",
            description: "A travel-focused lesson that simulates common real-world situations.",
            content: "Travel situation notes and scenario practice.",
          },
          {
            id: "culture-notes",
            title: "Cultural Notes for Conversation",
            type: "Reading",
            duration: "9 min",
            objective: "Understand social cues and politeness expectations in conversations.",
            description: "A short reading lesson on communication style and interaction norms.",
            content: "Cultural notes and etiquette reminders.",
          },
          {
            id: "final-roleplay",
            title: "Final Conversation Roleplay",
            type: "Assignment",
            duration: "25 min",
            objective: "Record and submit a complete conversation using course patterns.",
            description: "A capstone speaking task combining greetings, introductions, and responses.",
            content: "Assignment brief and submission checklist.",
          },
        ],
      },
    ],
  },
  "ngu phap n5": {
    instructor: "Kenji Sato",
    level: "JLPT N5",
    duration: "20 hours",
    isFeatured: true,
    materials: [
      resourceSchemaDefaults({
        id: "n5-grammar-roadmap",
        name: "JLPT N5 Grammar Roadmap",
        type: "PDF",
        size: "1.4 KB",
        url: "/materials/n5-grammar-roadmap.pdf",
      }),
      resourceSchemaDefaults({
        id: "particles-and-sentence-patterns-workbook",
        name: "Particles and Sentence Patterns Workbook",
        type: "PDF",
        size: "1.4 KB",
        url: "/materials/particles-and-sentence-patterns-workbook.pdf",
      }),
      resourceSchemaDefaults({
        id: "verb-conjugation-table",
        name: "Verb Conjugation Table",
        type: "XLSX",
        size: "5.5 KB",
        url: "/materials/verb-conjugation-table.xlsx",
      }),
      resourceSchemaDefaults({
        id: "n5-grammar-practice-pack",
        name: "N5 Grammar Practice Pack",
        type: "ZIP",
        size: "0.8 KB",
        url: "/materials/n5-grammar-practice-pack.zip",
      }),
      resourceSchemaDefaults({
        id: "n5-final-review-test",
        name: "N5 Final Review Test",
        type: "PDF",
        size: "1.3 KB",
        url: "/materials/n5-final-review-test.pdf",
      }),
    ],
    modules: [
      {
        id: "n5-foundation",
        title: "Module 1: Core Grammar",
        lessons: [
          {
            id: "basic-sentence-order",
            title: "Basic Sentence Order",
            type: "Video",
            duration: "17 min",
            objective: "Understand how simple Japanese sentences are structured.",
            description: "A guided lesson on sentence order and core grammar patterns.",
            content: "Sentence order explanations with simple examples.",
          },
          {
            id: "particles-wa-ga",
            title: "Particles wa and ga",
            type: "Reading",
            duration: "14 min",
            objective: "Differentiate two common particles used in simple sentences.",
            description: "A concise reading lesson on particle choice and common mistakes.",
            content: "Particle notes and practice examples.",
          },
          {
            id: "desu-masu-forms",
            title: "Desu and Masu Forms",
            type: "Video",
            duration: "20 min",
            objective: "Use polite sentence endings with confidence.",
            description: "A beginner-friendly lesson on polite grammar forms.",
            content: "Polite form usage examples and drills.",
          },
          {
            id: "core-grammar-quiz",
            title: "Core Grammar Quiz",
            type: "Quiz",
            duration: "12 min",
            objective: "Check understanding of sentence order, particles, and polite forms.",
            description: "A module-end quiz that learners must pass before moving to practice lessons.",
            content: "Core grammar quiz instructions and review prompts.",
          },
        ],
      },
      {
        id: "n5-practice",
        title: "Module 2: Practice and Review",
        lessons: [
          {
            id: "daily-patterns",
            title: "Daily Conversation Patterns",
            type: "Reading",
            duration: "12 min",
            objective: "See grammar used in everyday situations.",
            description: "Pattern-based review for practical conversation examples.",
            content: "Sample dialogues and grammar checkpoints.",
          },
          {
            id: "n5-review-quiz",
            title: "N5 Review Quiz",
            type: "Quiz",
            duration: "15 min",
            objective: "Reinforce recently learned grammar patterns.",
            description: "A short grammar review quiz for N5 learners.",
            content: "Quiz instructions and review notes.",
          },
        ],
      },
    ],
  },
  "kanji can ban": {
    instructor: "Mina Kobayashi",
    level: "Foundational",
    duration: "16 hours",
    isFeatured: true,
    materials: [
      resourceSchemaDefaults({
        id: "basic-kanji-roadmap",
        name: "Basic Kanji Roadmap",
        type: "PDF",
        size: "1.4 KB",
        url: "/materials/basic-kanji-roadmap.pdf",
      }),
      resourceSchemaDefaults({
        id: "kanji-radical-map",
        name: "Kanji Radical Map",
        type: "PDF",
        size: "1.4 KB",
        url: "/materials/kanji-radical-map.pdf",
      }),
      resourceSchemaDefaults({
        id: "kanji-writing-practice-sheets",
        name: "Kanji Writing Practice Sheets",
        type: "PDF",
        size: "1.3 KB",
        url: "/materials/kanji-writing-practice-sheets.pdf",
      }),
      resourceSchemaDefaults({
        id: "kanji-vocabulary-tracker",
        name: "Kanji Vocabulary Tracker",
        type: "XLSX",
        size: "5.9 KB",
        url: "/materials/kanji-vocabulary-tracker.xlsx",
      }),
      resourceSchemaDefaults({
        id: "kanji-review-practice-pack",
        name: "Kanji Review Practice Pack",
        type: "ZIP",
        size: "0.8 KB",
        url: "/materials/kanji-review-practice-pack.zip",
      }),
    ],
    modules: [
      {
        id: "kanji-basics",
        title: "Module 1: Kanji Basics",
        lessons: [
          {
            id: "kanji-radicals",
            title: "Understanding Radicals",
            type: "Video",
            duration: "16 min",
            objective: "Recognize basic radicals and how they support memorization.",
            description: "An introduction to visual grouping and radical-based learning.",
            content: "Radical reference and memory tips.",
          },
          {
            id: "first-20-kanji",
            title: "First 20 Core Kanji",
            type: "Reading",
            duration: "18 min",
            objective: "Learn your first foundational set of useful kanji.",
            description: "A guided reading lesson with example words and writing patterns.",
            content: "Kanji list and writing references.",
          },
          {
            id: "kanji-drill-1",
            title: "Kanji Drill 1",
            type: "Quiz",
            duration: "12 min",
            objective: "Check recognition and recall for the first kanji set.",
            description: "A practice drill focused on reading and meaning recall.",
            content: "Quiz notes and revision prompts.",
          },
        ],
      },
    ],
  },
};

export const normalizeCourseTitle = (title = "") =>
  title
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .trim();

export const getCourseTemplate = (title = "") =>
  courseTemplates[normalizeCourseTitle(title)] || null;

export const resolveCourseImage = (image = "", title = "") => {
  if (typeof image === "string" && image.startsWith("/images/")) {
    return image;
  }

  const normalizedTitle = normalizeCourseTitle(title);
  const imageFileName = typeof image === "string" ? image.split("/").pop()?.toLowerCase() : "";

  return (
    courseImageMap[imageFileName] ||
    courseImageMap[normalizedTitle] ||
    "/images/courses/course-placeholder.svg"
  );
};

export const hydrateCourseContent = (course) => {
  if (!course) return null;

  const plainCourse = course.toObject?.() || course;
  const template = getCourseTemplate(plainCourse.title) || {};
  const materials = plainCourse.materials?.length ? plainCourse.materials : template.materials || [];
  const modules = plainCourse.modules?.length ? plainCourse.modules : template.modules || [];

  return {
    ...plainCourse,
    image: resolveCourseImage(plainCourse.image, plainCourse.title),
    instructor: plainCourse.instructor || template.instructor || "Kotoba Learning Team",
    level: plainCourse.level || template.level || "All levels",
    duration: plainCourse.duration || template.duration || "Flexible schedule",
    isFeatured: plainCourse.isFeatured ?? template.isFeatured ?? false,
    materials: materials.map(resourceSchemaDefaults),
    modules: enrichModules(modules),
  };
};

