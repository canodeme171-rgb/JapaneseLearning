<template>
  <div v-if="course" class="payment-page">
    <section class="checkout-shell">
      <div class="checkout-main">
        <router-link :to="'/courses/' + course._id" class="back-link">Back to Course</router-link>
        <p class="eyebrow">Checkout</p>
        <h1>Secure your seat and keep learning</h1>
        <p class="checkout-copy">
          Review your order, scan the payment code, and confirm enrollment.
          The admin team will verify the transfer before the course is added to your learning hub.
        </p>

        <article class="order-card">
          <div class="order-media">
            <img :src="course.image" :alt="course.title" class="course-img" />
          </div>

          <div class="order-content">
            <div class="order-topline">
              <span>{{ courseTag }}</span>
              <span>{{ courseDuration }}</span>
            </div>

            <h2>{{ course.title }}</h2>
            <p class="description">{{ course.description }}</p>

            <div class="order-details">
              <div>
                <span>Price</span>
                <strong>{{ course.price.toLocaleString() }} VND</strong>
              </div>
              <div>
                <span>Access</span>
                <strong>Self-paced</strong>
              </div>
              <div>
                <span>Resources</span>
                <strong>{{ courseResources }}</strong>
              </div>
            </div>
          </div>
        </article>

        <div class="support-grid">
          <div class="support-card">
            <h3>What happens after payment?</h3>
            <ul>
              <li>Your order is saved as pending for admin review.</li>
              <li>The course is added after admin confirmation.</li>
              <li>You can continue in the My Learning area anytime.</li>
            </ul>
          </div>

          <div class="support-card">
            <h3>Included in your purchase</h3>
            <ul>
              <li>Structured lesson flow</li>
              <li>Downloadable study materials</li>
              <li>Flexible, self-paced access</li>
            </ul>
          </div>
        </div>

        <article class="proof-card">
          <p class="eyebrow">Transfer Proof</p>
          <h2>Submit your payment details</h2>
          <div class="proof-grid">
            <label>
              <span>Payer name</span>
              <input v-model="payerName" type="text" placeholder="Name shown on bank transfer" />
            </label>
            <label>
              <span>Payer bank</span>
              <input v-model="payerBank" type="text" placeholder="Example: Vietcombank" />
            </label>
            <label>
              <span>Transfer time</span>
              <input v-model="transferTime" type="datetime-local" />
            </label>
            <label>
              <span>Payment note</span>
              <input v-model="note" type="text" placeholder="Optional note for admin" />
            </label>
          </div>

          <label class="upload-box">
            <span>Receipt image or PDF</span>
            <input type="file" accept="image/png,image/jpeg,image/webp,application/pdf" @change="handleProofFile" />
            <strong>{{ paymentProof?.name || "Choose payment proof" }}</strong>
            <small>Accepted: JPG, PNG, WEBP, PDF. Maximum 5 MB.</small>
          </label>
        </article>
      </div>

      <aside class="payment-sidebar">
        <div class="payment-card">
          <p class="eyebrow">Payment Summary</p>
          <div class="summary-row">
            <span>Course</span>
            <strong>{{ course.title }}</strong>
          </div>
          <div class="summary-row">
            <span>Total</span>
            <strong>{{ course.price.toLocaleString() }} VND</strong>
          </div>
          <div class="summary-row">
            <span>Reference</span>
            <strong>{{ paymentReference }}</strong>
          </div>
          <div class="summary-row">
            <span>Bank</span>
            <strong>{{ bankLabel }}</strong>
          </div>
          <div class="summary-row">
            <span>Account</span>
            <strong>{{ accountLabel }}</strong>
          </div>

          <div class="qr-box">
            <h3>Scan to pay</h3>
            <a v-if="qrCode" :href="qrCode" target="_blank" rel="noopener" class="qr-link" title="Open QR code larger">
              <img :src="qrCode" class="qr-img" alt="Bank transfer QR code" />
            </a>
            <div v-else class="qr-missing">
              <strong>QR not configured</strong>
              <span>Add your real QR image or VietQR bank env values before deployment.</span>
            </div>
            <p>Use your banking app to scan this QR code, then upload the receipt below as transfer proof.</p>
          </div>

          <button class="confirm-btn" @click="confirmPayment" :disabled="isSubmitting">
            {{ isSubmitting ? "Processing..." : "Confirm Payment" }}
          </button>
        </div>
      </aside>
    </section>
  </div>

  <div v-else class="loading-state">
    <h2>Loading checkout...</h2>
  </div>
</template>

<script>
import api from "../api/axios";
import { authState } from "../stores/auth";
import { buildVietQrUrl, hasVietQrConfig, paymentConfig } from "../config/payment";

export default {
  name: "Payment",
  data() {
    return {
      authState,
      course: null,
      qrCode: "",
      paymentReference: "",
      payerName: "",
      payerBank: "",
      transferTime: "",
      note: "",
      paymentProof: null,
      isSubmitting: false,
    };
  },
  computed: {
    user() {
      return this.authState.user;
    },
    courseTag() {
      if (!this.course?.title) {
        return "Japanese";
      }

      if (/grammar/i.test(this.course.title)) {
        return "Grammar";
      }

      if (/kanji/i.test(this.course.title)) {
        return "Kanji";
      }

      return "Conversation";
    },
    courseDuration() {
      return this.course?.duration || "Flexible schedule";
    },
    courseResources() {
      const materialCount = this.course?.materials?.length || 0;
      return materialCount ? `${materialCount} study resources` : "Study materials included";
    },
    bankLabel() {
      if (this.course?.paymentQr?.url) {
        return "Course QR transfer";
      }

      if (hasVietQrConfig()) {
        return `${paymentConfig.bankName} (${paymentConfig.bankBin})`;
      }

      return paymentConfig.qrImageUrl ? "QR image transfer" : "Not configured";
    },
    accountLabel() {
      if (this.course?.paymentQr?.url) {
        return "Use the QR configured by the course admin";
      }

      if (paymentConfig.accountNumber) {
        return `${paymentConfig.accountNumber} - ${paymentConfig.accountName}`;
      }

      return paymentConfig.qrImageUrl ? paymentConfig.accountName : "Add payment env values";
    },
  },
  async created() {
    const courseId = this.$route.params.id;

    try {
      const res = await api.get(`/courses/${courseId}`);
      this.course = res.data;
      this.paymentReference = `ORDER-${Date.now()}-${String(this.course._id).slice(-5).toUpperCase()}`;
      this.qrCode = this.course.paymentQr?.url || buildVietQrUrl({
          amount: this.course.price,
          reference: this.paymentReference,
        });
    } catch (error) {
      console.error("Error loading course:", error);
    }
  },
  methods: {
    handleProofFile(event) {
      const file = event.target.files?.[0] || null;
      if (!file) {
        this.paymentProof = null;
        return;
      }

      const allowedTypes = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
      if (!allowedTypes.includes(file.type)) {
        alert("Please upload a JPG, PNG, WEBP, or PDF payment proof.");
        event.target.value = "";
        this.paymentProof = null;
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        alert("Payment proof must be 5 MB or smaller.");
        event.target.value = "";
        this.paymentProof = null;
        return;
      }

      this.paymentProof = file;
    },
    async confirmPayment() {
      if (this.isSubmitting) {
        return;
      }

      try {
        this.isSubmitting = true;

        if (!this.user) {
          alert("You need to log in first!");
          return this.$router.push("/login");
        }

        if (!this.payerName.trim()) {
          alert("Please enter the payer name shown on the bank transfer.");
          return;
        }

        if (!this.paymentProof) {
          alert("Please upload your payment proof before submitting.");
          return;
        }

        const formData = new FormData();
        formData.append("courseId", this.course._id);
        formData.append("paymentMethod", "bank_transfer");
        formData.append("paymentReference", this.paymentReference);
        formData.append("payerName", this.payerName.trim());
        formData.append("payerBank", this.payerBank.trim());
        formData.append("transferTime", this.transferTime);
        formData.append("note", this.note.trim());
        formData.append("paymentProof", this.paymentProof);

        await api.post("/orders", formData);

        alert("Payment submitted! Your order is pending admin confirmation.");
        this.$router.push("/my-orders");
      } catch (error) {
        console.error("Payment confirmation failed:", error);
        alert(error.response?.data?.message || "Something went wrong during payment.");
      } finally {
        this.isSubmitting = false;
      }
    },
  },
};
</script>

<style scoped>
.payment-page {
  min-height: 100vh;
  padding: 42px 24px 80px;
  background:
    radial-gradient(circle at top right, rgba(255, 126, 184, 0.18), transparent 26%),
    linear-gradient(180deg, #fff6fb 0%, #fff1f7 100%);
}

.checkout-shell,
.loading-state {
  max-width: 1180px;
  margin: 0 auto;
}

.checkout-shell {
  display: grid;
  grid-template-columns: 1.2fr 0.8fr;
  gap: 24px;
}

.checkout-main,
.payment-card,
.order-card,
.support-card,
.proof-card {
  background: rgba(255, 255, 255, 0.94);
  border: 1px solid rgba(255, 116, 177, 0.14);
  border-radius: 28px;
  box-shadow: 0 18px 45px rgba(167, 54, 110, 0.08);
}

.checkout-main {
  padding: 32px;
}

.back-link {
  display: inline-block;
  margin-bottom: 18px;
  color: #a32463;
  font-weight: 700;
  text-decoration: none;
}

.eyebrow {
  margin: 0 0 12px;
  text-transform: uppercase;
  letter-spacing: 0.18em;
  font-size: 12px;
  color: #ca4e87;
  font-weight: 700;
}

.checkout-main h1 {
  margin: 0;
  font-size: clamp(2.1rem, 4vw, 3.2rem);
  line-height: 1.05;
  color: #581b3c;
}

.checkout-copy {
  margin: 16px 0 24px;
  color: #6c5663;
  font-size: 16px;
  line-height: 1.8;
  max-width: 720px;
}

.order-card {
  display: grid;
  grid-template-columns: 280px 1fr;
  overflow: hidden;
  margin-bottom: 22px;
}

.order-media {
  background: #fde8f2;
}

.course-img {
  width: 100%;
  height: 100%;
  min-height: 260px;
  object-fit: cover;
}

.order-content {
  padding: 24px;
}

.order-topline {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  color: #8d6b79;
  font-size: 13px;
  margin-bottom: 12px;
}

.order-content h2 {
  margin: 0;
  color: #4f1d35;
  font-size: 30px;
}

.description {
  margin: 12px 0 18px;
  color: #6d5662;
  line-height: 1.75;
}

.order-details {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}

.order-details div {
  background: #fff8fb;
  border: 1px solid #f4dce9;
  border-radius: 18px;
  padding: 16px;
  display: grid;
  gap: 6px;
}

.order-details span,
.summary-row span,
.qr-box p,
.support-card li {
  color: #806674;
}

.order-details strong,
.summary-row strong {
  color: #5b2140;
}

.support-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
}

.support-card {
  padding: 22px;
}

.support-card h3,
.qr-box h3 {
  margin: 0 0 12px;
  color: #4f1d35;
}

.support-card ul {
  margin: 0;
  padding-left: 18px;
  display: grid;
  gap: 10px;
}

.proof-card {
  margin-top: 22px;
  padding: 24px;
}

.proof-card h2 {
  margin: 0 0 18px;
  color: #4f1d35;
  font-size: 26px;
}

.proof-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.proof-grid label,
.upload-box {
  display: grid;
  gap: 8px;
}

.proof-grid span,
.upload-box span {
  color: #6d5662;
  font-weight: 700;
  font-size: 13px;
}

.proof-grid input {
  min-height: 44px;
  border: 1px solid #f2dbe6;
  border-radius: 12px;
  padding: 0 12px;
  color: #4f1d35;
  background: #fffafd;
}

.upload-box {
  margin-top: 16px;
  border: 1px dashed #d78aaf;
  border-radius: 18px;
  padding: 18px;
  background: #fff8fb;
  cursor: pointer;
}

.upload-box input {
  width: 100%;
}

.upload-box strong {
  color: #a32463;
}

.upload-box small {
  color: #806674;
}

.payment-sidebar {
  align-self: start;
}

.payment-card {
  padding: 26px;
  position: sticky;
  top: 24px;
}

.summary-row {
  display: flex;
  justify-content: space-between;
  gap: 14px;
  padding: 12px 0;
  border-top: 1px solid #f2dbe6;
}

.summary-row:first-of-type {
  border-top: none;
  padding-top: 0;
}

.qr-box {
  margin: 18px 0 22px;
  text-align: center;
}

.qr-img {
  width: min(100%, 300px);
  aspect-ratio: 1 / 1;
  object-fit: contain;
  border-radius: 18px;
  box-shadow: 0 8px 20px rgba(255, 105, 180, 0.18);
  background: white;
  padding: 10px;
}

.qr-link {
  display: inline-flex;
  justify-content: center;
}

.qr-missing {
  width: 230px;
  min-height: 230px;
  margin: 0 auto;
  border-radius: 18px;
  border: 1px dashed #d78aaf;
  background: #fff8fb;
  color: #6f5965;
  padding: 18px;
  box-sizing: border-box;
  display: grid;
  place-items: center;
  align-content: center;
  gap: 8px;
}

.qr-missing strong {
  color: #a32463;
}

.qr-box p {
  margin: 14px 0 0;
  line-height: 1.7;
}

.confirm-btn {
  width: 100%;
  min-height: 50px;
  border: none;
  border-radius: 999px;
  background: linear-gradient(135deg, #ff4da6, #ff86c5);
  color: white;
  font-weight: 700;
  cursor: pointer;
}

.confirm-btn:disabled {
  opacity: 0.7;
  cursor: wait;
}

.loading-state {
  min-height: 60vh;
  display: grid;
  place-items: center;
  text-align: center;
}

@media (max-width: 1040px) {
  .checkout-shell,
  .support-grid,
  .order-card,
  .proof-grid {
    grid-template-columns: 1fr;
  }

  .payment-card {
    position: static;
  }

  .order-details {
    grid-template-columns: 1fr;
  }
}
</style>
