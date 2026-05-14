<template>
  <footer class="footer">
    <div class="footer-inner">
      <p>Kotoba-Learning keeps your study flow organized, visual, and easy to return to.</p>
      <span>© 2026 Kotoba-Learning. All rights reserved.</span>
    </div>
  </footer>
</template>

<style>
.footer {
  margin-top: 40px;
  padding: 18px 24px 28px;
  background: linear-gradient(180deg, rgba(255, 240, 247, 0.35), rgba(255, 228, 236, 0.95));
  color: #6f5965;
}

.footer-inner {
  max-width: 1180px;
  margin: 0 auto;
  border: 1px solid rgba(255, 116, 177, 0.12);
  background: rgba(255, 255, 255, 0.68);
  backdrop-filter: blur(14px);
  border-radius: 24px;
  box-shadow: 0 18px 40px rgba(167, 54, 110, 0.08);
  padding: 18px 22px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 18px;
}

.footer p,
.footer span {
  margin: 0;
  line-height: 1.6;
}

.footer span {
  color: #8d6d7d;
  white-space: nowrap;
}

@media (max-width: 760px) {
  .footer-inner {
    flex-direction: column;
    align-items: flex-start;
  }

  .footer span {
    white-space: normal;
  }
}
</style>
