# 🏋️‍♂️ GymFlow API — Modern Gym Management REST API

A production-ready, highly secure RESTful API for gym and fitness center management built with **TypeScript**, **Node.js/Express**, and **MongoDB Atlas**.

🌐 **Live Production API:** [https://gymflow-api-nwxk.onrender.com/health](https://gymflow-api-nwxk.onrender.com/health)  
📦 **Postman Collection:** [`/docs/gymflow-api.postman_collection.json`](./docs/gymflow-api.postman_collection.json)

---

## 🔑 Demo Credentials for Testing

Use these pre-configured credentials to test authenticated routes immediately:

| Role | Email | Password | Access Level |
|---|---|---|---|
| **Admin** | `admin@gymflow.dev` | `AdminPassword@123` | Full access (classes, members, bookings) |
| **Trainer** | `trainer@gymflow.dev` | `TrainerPassword@123` | Classes & attendance management |
| **Member** | `member@gymflow.dev` | `MemberPassword@123` | Class booking & profile access |

---

## ⚡ Key Architectural Features

- **Role-Based Access Control (RBAC):** Granular authorization across `admin`, `trainer`, and `member` roles using modular Express middlewares.
- **Dual-Token Authentication (JWT):** Short-lived Access Tokens (15m) paired with cryptographically signed Refresh Tokens (15d).
- **Atomic Booking Engine:** Uses MongoDB atomic `$inc` operators to manage live class capacity and eliminate race conditions.
- **Compound Database Indexes:** Enforces unique compound constraints (`{ member: 1, class: 1 }`) to prevent duplicate bookings at the database level.
- **Relational Data Mapping:** Utilizes Mongoose `.populate()` and optimized schemas for relational queries in a document database.
- **Clean Error Architecture:** Centralized error handling pipeline via a custom `ApiError` class.

---

## 🛠️ Tech Stack

- **Runtime & Framework:** Node.js, Express.js
- **Language:** TypeScript (Strict mode, ES2025/Node16 modules)
- **Database:** MongoDB & Mongoose ODM
- **Authentication:** JSON Web Tokens (`jsonwebtoken`), `bcryptjs`
- **Security:** CORS, environment variable encapsulation via `dotenv`

---

## 📋 API Endpoints Reference

### 🔐 Authentication (`/api/auth`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | Public | Register new user (Admin / Trainer / Member) |
| `POST` | `/api/auth/login` | Public | Login with email & password, returns JWT tokens |
| `POST` | `/api/auth/refresh` | Public | Refresh expired access token using refresh token |
| `GET`  | `/api/auth/me` | Authenticated | Fetch current user profile |

### 👥 Members Management (`/api/members`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/members` | Admin | Create/assign membership plan (`basic`, `premium`, `vip`) |
| `GET`  | `/api/members` | Admin, Trainer | List all members with pagination (`?page=1&limit=10`) |
| `GET`  | `/api/members/me` | Member | View personal membership status and plan |
| `GET`  | `/api/members/:id` | Admin, Trainer | Get specific member details (populated with user data) |
| `PATCH`| `/api/members/:id` | Admin | Update membership plan, status (`active`, `frozen`, `expired`) |

### 📅 Classes & Schedule (`/api/classes`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET`  | `/api/classes` | Public | List all active gym classes (filter by day / plan) |
| `GET`  | `/api/classes/:id` | Public | Get class details and real-time available seats |
| `POST` | `/api/classes` | Admin | Create new class with schedule, capacity, and trainer |
| `PUT`  | `/api/classes/:id` | Admin, Trainer | Update class schedule, trainer, or capacity |
| `DELETE`| `/api/classes/:id` | Admin | Soft delete class (`isActive: false`) |

### 🎟️ Bookings (`/api/bookings`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/bookings` | Member | Book a class (validates active plan, checks capacity) |
| `GET`  | `/api/bookings/my` | Member | View personal booking history |
| `GET`  | `/api/bookings` | Admin, Trainer | View all class bookings across members |
| `PATCH`| `/api/bookings/:id/cancel` | Member, Admin | Cancel booking & automatically restores seat count |
| `PATCH`| `/api/bookings/:id/attendance` | Admin, Trainer | Mark member attendance (`attended` / `no-show`) |

---

## 🚀 Getting Started

### 1. Clone the repository
```bash
git clone https://github.com/<your-username>/gymapi.git
cd gymapi
```

### 2. Install dependencies
```bash
npm install
```

### 3. Environment Configuration
Create a `.env` file in the root directory:
```env
PORT=3000
NODE_ENV=development
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/gymapi?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_jwt_key
REFRESH_SECRET=your_super_secret_refresh_key
EXPIRES_IN=15m
REFRESH_EXPIRES_IN=15d
CLIENT_URL=http://localhost:5173
```

### 4. Build and Run
```bash
# Development mode (with live reload)
npm run dev

# Production build
npm run build

# Start production server
npm start
```

---

## 📄 License
ISC © 2026 Suryansh
