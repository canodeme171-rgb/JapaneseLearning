import Course from "../models/Course.js";

// Lấy tất cả khóa học
export const getCourses = async (req, res) => {
  try {
    const courses = await Course.find();
    res.json(courses);
  } catch (error) {
    res.status(500).json({ message: "Lỗi khi lấy danh sách khóa học" });
  }
};

// Lấy khóa học nổi bật
export const getFeaturedCourses = async (req, res) => {
  try {
    const courses = await Course.find({ isFeatured: true });
    res.json(courses);
  } catch (error) {
    res.status(500).json({ message: "Lỗi khi lấy khóa học nổi bật" });
  }
};

// Tạo khóa học mới
export const createCourse = async (req, res) => {
  try {
    const { title, description, price, image, isFeatured } = req.body;
    const newCourse = new Course({ title, description, price, image, isFeatured });
    await newCourse.save();
    res.status(201).json(newCourse);
  } catch (error) {
    res.status(500).json({ message: "Lỗi khi tạo khóa học mới" });
  }
};

// Lấy chi tiết 1 khóa học theo ID
export const getCourseById = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ message: "Không tìm thấy khóa học" });
    }
    res.json(course);
  } catch (error) {
    res.status(500).json({ message: "Lỗi khi lấy chi tiết khóa học" });
  }
};
