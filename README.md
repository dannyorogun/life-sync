# LifeSync — Personal Development Tracker

A full-stack web app to track daily progress across **Mental**, **Spiritual**, and **Physical** pillars — 7 habits each, 21 total.

---

## Stack

| Layer | Tech |
|---|---|
| Backend | Node.js, Express, Sequelize ORM |
| Database | PostgreSQL |
| Auth | JWT (Bearer tokens) |
| Frontend | React 18 + Vite |
| Styling | Tailwind CSS v3 |
| Charts | Recharts |

---

## Project Structure

```
LifeSync/
├── Server/
│   ├── src/
│   │   ├── config/         # DB config
│   │   ├── controllers/    # Business logic
│   │   ├── middleware/     # Auth, error handling
│   │   ├── models/         # Sequelize models
│   │   ├── routes/         # Express routers
│   │   └── seeders/        # Seed categories & habits
│   ├── .env
│   └── server.js
└── Client/
    └── src/
        ├── api/            # Axios instance
        ├── components/     # Layout, Dashboard, Habits
        ├── context/        # AuthContext
        ├── pages/          # Dashboard, Category, Login, Register, Profile
        └── App.jsx
```

---

## Setup

### 1. Database

Create a PostgreSQL database:
```sql
CREATE DATABASE lifesync;
```

### 2. Backend

```bash
cd Server
cp .env.example .env   # Edit DB credentials and JWT_SECRET
npm install
npm start              # Syncs DB schema automatically

# Seed the 21 predefined habits
npm run seed
```

### 3. Frontend

```bash
cd Client
npm install
npm run dev            # Starts on http://localhost:5173
```

---

## API Endpoints

### Auth
| Method | Route | Description |
|---|---|---|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Sign in |
| GET | `/api/auth/me` | Get current user |
| PATCH | `/api/auth/me` | Update profile |

### Categories & Habits
| Method | Route | Description |
|---|---|---|
| GET | `/api/categories` | All 3 categories with habits |
| GET | `/api/habits` | All 21 habits |
| GET | `/api/habits/category/:id` | Habits by category |

### Progress
| Method | Route | Description |
|---|---|---|
| POST | `/api/progress` | Upsert daily log |
| GET | `/api/progress/date/:date` | Logs for a date |
| GET | `/api/progress/range?startDate=&endDate=` | Logs for range |
| DELETE | `/api/progress/:id` | Delete a log |

### Dashboard
| Method | Route | Description |
|---|---|---|
| GET | `/api/dashboard/today` | Full today summary |
| GET | `/api/dashboard/weekly` | 7-day chart data |
| GET | `/api/dashboard/streak` | Current streak |

---

## The 21 Habits

### 🧠 Mental
1. Reading
2. Online Learning
3. Deep Work / Focus Session
4. Journaling
5. Problem Solving / Puzzles
6. Language Learning
7. Mindful Listening / Podcast

### ✨ Spiritual
1. Prayer
2. Meditation
3. Nature Walk
4. Gratitude Reflection
5. Scripture / Sacred Reading
6. Fasting
7. Acts of Kindness

### 💪 Physical
1. Cardio Exercise
2. Strength Training
3. Stretching / Yoga
4. Calorie Tracking
5. Hydration Tracking
6. Sleep Tracking
7. Rest / Recovery
# life-sync
