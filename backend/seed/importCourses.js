import mongoose from "mongoose";
import dotenv from "dotenv";
import Course from "../models/Course.js";
import courses from "./courses.js";

dotenv.config();

const DEFAULT_MONGO_URI = "mongodb://127.0.0.1:27017/e_learning";

const importData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || DEFAULT_MONGO_URI);

    await Course.deleteMany();
    await Course.insertMany(courses);

    console.log("Import courses thanh cong!");
    process.exit();
  } catch (error) {
    console.error("Import that bai:", error);
    process.exit(1);
  }
};

importData();
