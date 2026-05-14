# E-Learning Frontend

User-facing and admin web interface for the E-Learning system. The app is built with Vue 3, Vite, and Axios, and connects to the Express backend through the `VITE_API_URL` environment variable.

## Tech Stack

- Vue 3
- Vite
- Vue Router
- Axios
- Plain CSS in `src/style.css` and `src/assets/main.css`

## Requirements

- Node.js 18 or newer
- npm
- Backend running at `http://localhost:5000` or another configured API URL

## Installation

```bash
npm install
```

## Environment Variables

Copy the example file if needed:

```bash
copy .env.example .env
```

Important variables:

```env
VITE_API_URL=http://localhost:5000/api

VITE_PAYMENT_BANK_BIN=
VITE_PAYMENT_BANK_NAME=MB Bank
VITE_PAYMENT_ACCOUNT_NUMBER=your_account_number
VITE_PAYMENT_ACCOUNT_NAME=your_account_name
VITE_PAYMENT_QR_IMAGE_URL=/images/payment/payment-qr-cropped.png
```

Do not commit real bank account details if the repository is shared publicly.

## Development

```bash
npm run dev
```

Vite usually serves the app at:

```text
http://localhost:5173
```

## Production Build

```bash
npm run build
```

The production output is generated in:

```text
dist/
```

## Preview Production Build

```bash
npm run preview
```

## Folder Structure

```text
src/
  api/          Axios configuration
  components/   Shared UI components
  config/       Payment config and frontend constants
  data/         Static learning data
  pages/        User and admin pages
  router/       Route definitions and auth guards
  stores/       Authentication state
```

## Main Features

- User registration, login, and role-based access
- Course listing and course detail pages
- Course payment and order tracking
- Learning area, lessons, notes, and progress tracking
- Study planner, certificates, support, and account settings
- Admin dashboard for courses, users, and orders

## Backend Connection Notes

The frontend sends the login token with this header:

```text
Authorization: Bearer <token>
```

When uploading files with `FormData`, the Axios configuration removes the `Content-Type` header so the browser can set the multipart boundary automatically.
