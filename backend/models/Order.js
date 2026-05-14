import mongoose from "mongoose";

const orderSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      required: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    status: {
      type: String,
      enum: ["pending", "paid", "cancelled", "refunded"],
      default: "pending",
    },
    paymentMethod: {
      type: String,
      enum: ["bank_transfer", "manual", "cash"],
      default: "bank_transfer",
    },
    paymentReference: {
      type: String,
      default: "",
    },
    payerName: {
      type: String,
      default: "",
    },
    payerBank: {
      type: String,
      default: "",
    },
    transferTime: {
      type: Date,
      default: null,
    },
    proofImage: {
      url: { type: String, default: "" },
      fileName: { type: String, default: "" },
      mimeType: { type: String, default: "" },
      size: { type: Number, default: 0 },
      uploadedAt: { type: Date, default: null },
    },
    verifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    verifiedAt: {
      type: Date,
      default: null,
    },
    paidAt: {
      type: Date,
      default: null,
    },
    note: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

orderSchema.index({ userId: 1, courseId: 1, status: 1 });

export default mongoose.model("Order", orderSchema);
