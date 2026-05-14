const users = [
  {
    name: "Admin",
    email: "admin@example.com",
    password: "123456",
    role: "admin",
    enrolledCourseTitles: [],
    completedLessonsByCourse: {},
  },
  {
    name: "Student",
    email: "student@example.com",
    password: "123456",
    role: "user",
    enrolledCourseTitles: ["Tiếng Nhật giao tiếp", "Ngữ pháp N5", "Kanji căn bản"],
    completedLessonsByCourse: {
      "Tiếng Nhật giao tiếp": ["alphabet-foundation", "survival-phrases"],
      "Ngữ pháp N5": ["basic-sentence-order"],
      "Kanji căn bản": [],
    },
  },
];

export default users;
