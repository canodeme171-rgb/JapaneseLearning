import mongoose from "mongoose";
import dotenv from "dotenv";
import Course from "../models/Course.js";
import courses from "./courses.js";

dotenv.config();

const importData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    // Xóa dữ liệu cũ
    await Course.deleteMany();

    // Import mới
    await Course.insertMany(courses);

    console.log("✅ Import courses thành công!");
    process.exit();
  } catch (error) {
    console.error("❌ Import thất bại:", error);
    process.exit(1);
  }
};

importData();
