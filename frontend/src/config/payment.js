const env = import.meta.env;

export const paymentConfig = {
  qrImageUrl: env.VITE_PAYMENT_QR_IMAGE_URL || "",
  bankBin: env.VITE_PAYMENT_BANK_BIN || "",
  bankName: env.VITE_PAYMENT_BANK_NAME || "Your bank",
  accountNumber: env.VITE_PAYMENT_ACCOUNT_NUMBER || "",
  accountName: env.VITE_PAYMENT_ACCOUNT_NAME || "Course Admin",
};

export const hasVietQrConfig = () =>
  Boolean(paymentConfig.bankBin && paymentConfig.accountNumber);

export const buildVietQrUrl = ({ amount, reference }) => {
  if (!hasVietQrConfig()) {
    return paymentConfig.qrImageUrl;
  }

  const description = encodeURIComponent(reference);
  const accountName = encodeURIComponent(paymentConfig.accountName);

  return `https://img.vietqr.io/image/${paymentConfig.bankBin}-${paymentConfig.accountNumber}-compact2.png?amount=${Number(
    amount || 0
  )}&addInfo=${description}&accountName=${accountName}`;
};
