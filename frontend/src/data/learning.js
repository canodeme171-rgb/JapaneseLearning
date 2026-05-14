export const learningCourses = [
  {
    id: "japanese-communication",
    title: "Japanese Communication Mastery",
    subtitle: "Build confidence in real-life conversations",
    instructor: "Aiko Tanaka",
    level: "Beginner to Intermediate",
    duration: "24 hours",
    totalLessons: 12,
    completedLessons: 4,
    progressPercent: 33,
    nextLessonId: "greetings-roleplay",
    thumbnail:
      "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=900&q=80",
    description:
      "A practical Japanese course focused on speaking, listening, and everyday communication with clear lesson progression.",
    materials: [
      { id: "phrasebook", name: "Starter Phrasebook", type: "PDF", size: "2.4 MB" },
      { id: "vocabulary", name: "Vocabulary Tracker", type: "Spreadsheet", size: "450 KB" },
      { id: "audio-pack", name: "Pronunciation Audio Pack", type: "ZIP", size: "18 MB" },
    ],
    modules: [
      {
        id: "core-basics",
        title: "Module 1: Core Basics",
        completedLessons: 2,
        totalLessons: 4,
        lessons: [
          {
            id: "alphabet-foundation",
            title: "Alphabet and Pronunciation",
            type: "Video",
            duration: "18 min",
            status: "completed",
            objective: "Understand hiragana sounds and core pronunciation rules.",
            description:
              "A guided introduction to the Japanese sound system with simple repeat-after-me practice.",
            resources: ["Pronunciation chart", "Audio shadowing sheet"],
          },
          {
            id: "survival-phrases",
            title: "Essential Survival Phrases",
            type: "Reading",
            duration: "12 min",
            status: "completed",
            objective: "Use greetings, thanks, and polite everyday phrases naturally.",
            description:
              "A compact reading lesson covering high-frequency phrases and usage notes.",
            resources: ["Phrase flashcards", "Practice worksheet"],
          },
          {
            id: "greetings-roleplay",
            title: "Greetings Roleplay",
            type: "Video",
            duration: "22 min",
            status: "in_progress",
            objective: "Apply greetings in short roleplay situations with polite responses.",
            description:
              "A scenario-based lesson with speaking prompts, teacher modeling, and repetition drills.",
            resources: ["Roleplay script", "Speaking checklist"],
          },
          {
            id: "quick-check-1",
            title: "Quick Check 1",
            type: "Quiz",
            duration: "10 min",
            status: "locked",
            objective: "Review the first four lessons through a short knowledge check.",
            description:
              "A lesson-end quiz that tests phrase recognition, pronunciation, and simple response building.",
            resources: ["Quiz guide"],
          },
        ],
      },
      {
        id: "daily-conversations",
        title: "Module 2: Daily Conversations",
        completedLessons: 2,
        totalLessons: 4,
        lessons: [
          {
            id: "introductions",
            title: "Introducing Yourself",
            type: "Video",
            duration: "19 min",
            status: "completed",
            objective: "Introduce yourself with name, country, and simple personal details.",
            description:
              "A structured speaking lesson with sentence patterns for meeting new people.",
            resources: ["Sentence builder", "Self-introduction template"],
          },
          {
            id: "asking-questions",
            title: "Asking Basic Questions",
            type: "Video",
            duration: "21 min",
            status: "completed",
            objective: "Ask simple questions about identity, location, and preferences.",
            description:
              "Learn how to ask and answer basic questions in short natural exchanges.",
            resources: ["Question pattern sheet", "Practice prompts"],
          },
          {
            id: "shopping-talk",
            title: "Shopping Conversation",
            type: "Reading",
            duration: "15 min",
            status: "locked",
            objective: "Navigate a simple purchase and ask about items and prices.",
            description:
              "A situational reading lesson with useful dialogue patterns and practical vocabulary.",
            resources: ["Shopping phrase guide"],
          },
          {
            id: "listening-checkpoint",
            title: "Listening Checkpoint",
            type: "Quiz",
            duration: "14 min",
            status: "locked",
            objective: "Test listening comprehension across recent conversation topics.",
            description:
              "A checkpoint quiz focused on understanding practical Japanese in context.",
            resources: ["Listening transcript"],
          },
        ],
      },
      {
        id: "confidence-builders",
        title: "Module 3: Confidence Builders",
        completedLessons: 0,
        totalLessons: 4,
        lessons: [
          {
            id: "speaking-speed",
            title: "Speaking with Better Flow",
            type: "Video",
            duration: "16 min",
            status: "locked",
            objective: "Improve natural pacing and confidence in short conversations.",
            description:
              "Focused speaking drills to reduce hesitation and make responses smoother.",
            resources: ["Shadowing guide"],
          },
          {
            id: "travel-situations",
            title: "Travel Situations",
            type: "Video",
            duration: "24 min",
            status: "locked",
            objective: "Use practical Japanese for transport, hotels, and travel questions.",
            description:
              "A travel-focused lesson that simulates common real-world situations.",
            resources: ["Travel phrase pack"],
          },
          {
            id: "culture-notes",
            title: "Cultural Notes for Conversation",
            type: "Reading",
            duration: "9 min",
            status: "locked",
            objective: "Understand social cues and politeness expectations in conversations.",
            description:
              "A short reading lesson on communication style, politeness, and common interaction norms.",
            resources: ["Cultural notes PDF"],
          },
          {
            id: "final-roleplay",
            title: "Final Conversation Roleplay",
            type: "Assignment",
            duration: "25 min",
            status: "locked",
            objective: "Record and submit a complete conversation using course patterns.",
            description:
              "A capstone speaking task combining greetings, introductions, questions, and responses.",
            resources: ["Submission rubric", "Roleplay prompts"],
          },
        ],
      },
    ],
  },
  {
    id: "jlpt-n3-prep",
    title: "JLPT N3 Accelerator",
    subtitle: "Structure your prep with weekly goals and review checkpoints",
    instructor: "Kenji Sato",
    level: "Intermediate",
    duration: "36 hours",
    totalLessons: 16,
    completedLessons: 16,
    progressPercent: 100,
    nextLessonId: null,
    thumbnail:
      "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=900&q=80",
    description:
      "A focused prep course for JLPT N3 covering grammar, listening, reading, and exam strategy.",
    materials: [
      { id: "grammar-map", name: "Grammar Roadmap", type: "PDF", size: "3.1 MB" },
      { id: "mock-exam", name: "Mock Exam Pack", type: "ZIP", size: "12 MB" },
    ],
    modules: [
      {
        id: "n3-grammar",
        title: "Module 1: N3 Grammar",
        completedLessons: 8,
        totalLessons: 8,
        lessons: [
          {
            id: "n3-intro",
            title: "N3 Strategy Overview",
            type: "Video",
            duration: "14 min",
            status: "completed",
            objective: "Understand the exam structure and build a study plan.",
            description:
              "An overview lesson that helps learners map out the study path before diving into practice.",
            resources: ["Study planner"],
          },
        ],
      },
      {
        id: "n3-practice",
        title: "Module 2: Reading and Listening Practice",
        completedLessons: 8,
        totalLessons: 8,
        lessons: [
          {
            id: "mock-review",
            title: "Full Mock Review",
            type: "Quiz",
            duration: "45 min",
            status: "completed",
            objective: "Evaluate readiness through a timed mixed-skill checkpoint.",
            description:
              "A final review lesson tying together reading, listening, and pacing strategy.",
            resources: ["Answer key", "Review checklist"],
          },
        ],
      },
    ],
  },
];

export const getLearningCourseById = (courseId) =>
  learningCourses.find((course) => course.id === courseId);

export const getLessonById = (course, lessonId) => {
  if (!course) return null;

  for (const module of course.modules) {
    const lesson = module.lessons.find((item) => item.id === lessonId);
    if (lesson) {
      return {
        ...lesson,
        moduleId: module.id,
        moduleTitle: module.title,
      };
    }
  }

  return null;
};

export const getFlattenedLessons = (course) =>
  course
    ? course.modules.flatMap((module) =>
        module.lessons.map((lesson) => ({
          ...lesson,
          moduleId: module.id,
          moduleTitle: module.title,
        }))
      )
    : [];
