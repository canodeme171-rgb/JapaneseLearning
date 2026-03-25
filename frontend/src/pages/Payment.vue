<template>
    <div class="payment-page" v-if="course">
      <div class="payment-container">
        <h2>Thanh toán khóa học</h2>
  
        <!-- Thông tin khóa học -->
        <div class="course-box">
          <img :src="course.image" class="course-img" />
          <div class="course-info">
            <h3>{{ course.title }}</h3>
            <p>{{ course.description }}</p>
            <p class="price">💰 Giá: {{ course.price.toLocaleString() }}đ</p>
          </div>
        </div>
  
        <!-- QR code -->
        <div class="qr-box">
          <h3>🔍 Quét mã QR để thanh toán</h3>
          <img :src="qrCode" class="qr-img" alt="QR Code" />
        </div>
  
        <!-- Nút xác nhận -->
        <button class="confirm-btn" @click="confirmPayment">
          Xác nhận đã thanh toán
        </button>
      </div>
    </div>
  
    <div v-else class="loading">⏳ Đang tải dữ liệu...</div>
  </template>
  
  <script>
  import api from "../api/axios";
  import QRCode from "qrcode";
  
  export default {
    name: "Payment",
    data() {
      return {
        course: null,
        qrCode: "",
      };
    },
    async created() {
      const courseId = this.$route.params.id;
  
      try {
        const res = await api.get(`/courses/${courseId}`);
        this.course = res.data;
  
        // Tạo QR code thanh toán
        this.qrCode = await QRCode.toDataURL(
          `Thanh toán khóa học: ${this.course.title} - Giá: ${this.course.price}`
        );
      } catch (error) {
        console.error("Lỗi tải khóa học:", error);
      }
    },
    methods: {
      async confirmPayment() {
        try {
          const user = JSON.parse(localStorage.getItem("user"));
  
          if (!user) {
            alert("Bạn phải đăng nhập trước!");
            return this.$router.push("/login");
          }
  
          // Gửi request lưu khóa học vào user
          await api.post(`/users/enroll`, {
            userId: user._id,
            courseId: this.course._id,
          });
  
          alert("🎉 Thanh toán thành công! Khóa học đã được thêm vào hồ sơ.");
          this.$router.push("/profile");
        } catch (error) {
          console.error("Lỗi khi xác nhận thanh toán:", error);
          alert("❌ Có lỗi xảy ra khi thanh toán.");
        }
      },
    },
  };
  </script>
  
  <style scoped>
  .payment-page {
    display: flex;
    justify-content: center;
    align-items: center;
    padding: 40px 20px;
    background: #fff0f5;
    min-height: 90vh;
  }
  
  .payment-container {
    background: white;
    padding: 30px;
    border-radius: 18px;
    box-shadow: 0 6px 18px rgba(255, 105, 180, 0.25);
    width: 600px;
    animation: fadeIn 0.8s ease;
    text-align: center;
  }
  
  .course-box {
    display: flex;
    background: #ffe4f2;
    padding: 20px;
    border-radius: 14px;
    margin-bottom: 25px;
    gap: 15px;
    align-items: center;
  }
  
  .course-img {
    width: 150px;
    height: 100px;
    border-radius: 10px;
    object-fit: cover;
  }
  
  .course-info {
    text-align: left;
  }
  
  .price {
    color: #e04391;
    font-weight: bold;
  }
  
  .qr-box {
    margin: 25px 0;
  }
  
  .qr-img {
    width: 220px;
    height: 220px;
    border-radius: 12px;
    box-shadow: 0 4px 12px rgba(255, 105, 180, 0.3);
  }
  
  .confirm-btn {
    background: linear-gradient(135deg, #ff4da6, #ff80bf);
    padding: 12px 20px;
    border: none;
    color: white;
    border-radius: 10px;
    cursor: pointer;
    font-weight: bold;
    transition: 0.3s ease;
  }
  
  .confirm-btn:hover {
    transform: scale(1.05);
    background: linear-gradient(135deg, #e04391, #ff99c8);
  }
  
  .loading {
    text-align: center;
    padding: 50px;
    font-size: 20px;
    color: gray;
  }
  
  @keyframes fadeIn {
    from { opacity: 0 }
    to { opacity: 1 }
  }
  </style>
  