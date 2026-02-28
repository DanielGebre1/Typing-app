# Typing Test API

Production-ready backend for the typing test platform.

## Setup

```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your DATABASE_URL and JWT_SECRET
npm run db:generate
npm run db:push   # or db:migrate for migrations
npm run dev
```

## API

### Auth

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register (body: name, email, password) |
| POST | `/api/auth/login` | Login (body: email, password) |
| GET | `/api/auth/me` | Current user (Bearer token) |

### Results

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/results` | Submit result (Bearer token, body: wpm, rawWpm, accuracy, duration) |
| GET | `/api/results/me` | My results (Bearer token) |
| GET | `/api/results/leaderboard?limit=10` | Top scores by WPM |

## Response format

Success: `{ "success": true, "data": ... }`  
Error: `{ "success": false, "message": "..." }`
