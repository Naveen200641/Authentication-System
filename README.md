# 🛡️ ShieldAuth: Secure Authentication System

A premium, glassmorphic dark-theme User Registration and Login application built using React (Vite), Node.js, Express, and MongoDB.

## ✨ Features

- **User Registration**: Add new accounts with client and server-side validation.
- **User Login**: Securely authenticate existing users.
- **Password Hashing**: Protect credentials using a 10-round salt hashing process with `bcryptjs`.
- **Stateless JWT Authorization**: Session state handled through cryptographically signed JSON Web Tokens.
- **Protected Routing**: Dashboard access is restricted to authenticated users.
- **Live JWT Inspecting Tool**: Decodes and inspects the token's Header and Payload directly on the user dashboard.
- **Real-time Operations log**: Monitor server and database validation operations on a console panel.
- **Zero-Setup Database Falling Back**: Programmatically launches a virtual local `mongodb-memory-server` database if no external database is configured.

---

## 🛠️ Technology Stack

- **Frontend**: React (scaffolded via Vite), Vanilla CSS (premium custom designs), Lucide React (Icons), React Router
- **Backend**: Node.js, Express.js
- **Database**: MongoDB (via Mongoose ODM)
- **Security**: JWT (`jsonwebtoken`), Password Hashing (`bcryptjs`)

---

## 🚀 How to Run Locally

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed.

### 1. Set Up the Backend
1. Open a terminal and navigate to `backend/`.
2. (Optional) Create or edit the `.env` file and supply a `MONGO_URI` (leave blank to run the in-memory database fallback automatically!).
3. Run the development server:
   ```bash
   npm run dev
   ```
   *The API will start listening on port 5000.*

### 2. Set Up the Frontend
1. Open another terminal and navigate to `frontend/`.
2. Run the development server:
   ```bash
   npm run dev
   ```
   *The client dashboard will be available at [http://localhost:5173/](http://localhost:5173/).*

---

## 🧪 Testing the APIs

You can run automated integration tests on the backend API endpoints:
1. Navigate to the `backend/` directory.
2. Run the test script:
   ```bash
   node verify.js
   ```
