import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

// Register
export const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ message: "Email đã tồn tại" });

    const hashed = await bcrypt.hash(password, 10);

    const user = new User({
      name,
      email,
      password: hashed,
    });

    await user.save();
    res.status(201).json({ message: "Đăng ký thành công" });

  } catch (err) {
    res.status(500).json({ message: "Lỗi server khi đăng ký" });
  }
};


// Login

export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }); 
    if (!user) return res.status(400).json({ message: "Sai email hoặc mật khẩu" });

    const validPass = await bcrypt.compare(password, user.password);
    if (!validPass) return res.status(400).json({ message: "Sai email hoặc mật khẩu" });

    const token = jwt.sign({ id: user._id }, "SECRET123", { expiresIn: "7d" });

    res.json({
      token,
      user: {
        _id: user._id,
        name: user.name,
        role: user.role,
        email: user.email,
      }
    });

  } catch (err) {
    res.status(500).json({ message: "Lỗi server khi đăng nhập" });
  }
};



// API: Enroll course

export const enrollCourse = async (req, res) => {
  try {
    const userId = req.user._id;  
    const { courseId } = req.body;

    const user = await User.findById(userId);
    if (!user)
      return res.status(404).json({ message: "User không tồn tại" });

    // If 
    if (user.enrolledCourses.some(id => id.toString() === courseId)) {
      return res.status(400).json({ message: "Bạn đã đăng ký khóa này rồi!" });
    }

    user.enrolledCourses.push(courseId);
    await user.save();

    res.json({ message: "Đăng ký khóa học thành công!" });

  } catch (err) {
    res.status(500).json({ message: "Lỗi server khi đăng ký khóa học" });
  }
};



// Get user information + registered courses

export const getUserProfile = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id).populate("enrolledCourses");

    if (!user) return res.status(404).json({ message: "Không tìm thấy user" });

    res.json(user);

  } catch (err) {
    res.status(500).json({ message: "Lỗi server khi lấy thông tin user" });
  }
};
