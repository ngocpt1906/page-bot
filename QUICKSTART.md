# Quick Start Guide

## 1. Install Dependencies

```bash
yarn install
```

## 2. Create .env File

Create a `.env` file in the root directory:

```env
# Required
BOT_TOKEN=your_telegram_bot_token
TELEGRAM_BOT_TOKEN=your_telegram_bot_token
GEMINI_API_KEY=your_gemini_api_key
MONGODB_URI=mongodb://localhost:27017/page-bot
JWT_SECRET=change_this_secret_key
API_KEY=change_this_api_key

# Optional (for Facebook posting)
FACEBOOK_C_USER=your_facebook_cookie
FACEBOOK_XS=your_facebook_cookie

# Defaults (usually don't need to change)
PORT=3000
JWT_EXPIRES_IN=1d
ADMIN_DASHBOARD_URL=http://localhost:3001
VITE_BACKEND_API_URL=http://localhost:3000
```

## 3. Start MongoDB

**Option A: Using Docker**
```bash
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

**Option B: Local MongoDB**
Make sure MongoDB is installed and running on port 27017

## 4. Run All Apps

```bash
yarn dev
```

This starts:
- ✅ Backend API: http://localhost:3000
- ✅ Admin Dashboard: http://localhost:3001
- ✅ Telegram Bot: Running (no HTTP port)

## 5. Test the Application

### A. Create Admin User

```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d "{\"username\":\"admin\",\"password\":\"admin123\"}"
```

### B. Login to Admin Dashboard

1. Open http://localhost:3001
2. Login with: `admin` / `admin123`

### C. Test Telegram Bot

1. Open Telegram
2. Find your bot
3. Send `/start`
4. Send `/post` and follow the prompts

## Troubleshooting

**Port already in use?**
- Backend (3000): Change `PORT` in `.env`
- Dashboard (3001): Change port in `apps/admin-dashboard/vite.config.ts`

**MongoDB connection failed?**
- Check MongoDB is running: `mongosh` or `docker ps`
- Verify `MONGODB_URI` in `.env`

**Bot not responding?**
- Check `BOT_TOKEN` is correct
- Ensure backend is running (bot needs it)
- Check bot logs in terminal
