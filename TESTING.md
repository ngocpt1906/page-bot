# Testing Guide

This guide will help you set up and test the Page Bot application.

## Prerequisites

1. **Node.js** (>= 18.0.0) and **Yarn** installed
2. **MongoDB** running locally or accessible
3. **Telegram Bot Token** from [@BotFather](https://t.me/botfather)
4. **Google Gemini API Key** from [Google AI Studio](https://makersuite.google.com/app/apikey)
5. **Facebook Cookies** (optional, for Facebook posting feature)

## Step 1: Install Dependencies

```bash
yarn install
```

## Step 2: Set Up Environment Variables

Create a `.env` file in the root directory with the following variables:

```env
# Telegram Bot Configuration
BOT_TOKEN=your_telegram_bot_token_here
TELEGRAM_BOT_TOKEN=your_telegram_bot_token_here

# Google Generative AI API Key
GEMINI_API_KEY=your_gemini_api_key

# MongoDB Connection String
MONGODB_URI=mongodb://localhost:27017/page-bot

# Facebook Authentication (Optional - for Facebook posting)
FACEBOOK_C_USER=your_c_user_cookie_value
FACEBOOK_XS=your_xs_cookie_value

# Backend API Configuration
PORT=3000
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRES_IN=1d
API_KEY=your_api_key_for_telegram_bot_change_this

# Admin Dashboard Configuration
ADMIN_DASHBOARD_URL=http://localhost:3001
VITE_BACKEND_API_URL=http://localhost:3000
```

## Step 3: Start MongoDB

Make sure MongoDB is running:

```bash
# If using Docker
docker run -d -p 27017:27017 --name mongodb mongo:latest

# Or start your local MongoDB service
```

## Step 4: Run the Applications

### Option A: Run All Apps Together (Recommended)

```bash
yarn dev
```

This will start:
- Backend API on `http://localhost:3000`
- Admin Dashboard on `http://localhost:3001`
- Telegram Bot (no HTTP server)

### Option B: Run Apps Individually

**Terminal 1 - Backend:**
```bash
cd apps/backend
yarn dev
```

**Terminal 2 - Admin Dashboard:**
```bash
cd apps/admin-dashboard
yarn dev
```

**Terminal 3 - Telegram Bot:**
```bash
cd apps/telegram-bot
yarn dev
```

## Step 5: Testing

### Test 1: Backend API

1. **Register a user:**
```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"password123"}'
```

2. **Login and get JWT token:**
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"password123"}'
```

Save the `access_token` from the response.

3. **Test getting posts (requires JWT):**
```bash
curl -X GET http://localhost:3000/posts \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

4. **Test creating a post (requires API key):**
```bash
curl -X POST http://localhost:3000/posts \
  -H "Content-Type: application/json" \
  -H "x-api-key: your_api_key_for_telegram_bot_change_this" \
  -d '{
    "userId": 123456,
    "chatId": 789012,
    "keywords": "test keywords",
    "generatedContent": [
      {
        "title": "Test Post",
        "content": "This is a test post content"
      }
    ]
  }'
```

### Test 2: Admin Dashboard

1. Open `http://localhost:3001` in your browser
2. You should see the login page
3. Login with the credentials you created (e.g., `admin` / `password123`)
4. You should see the posts list page
5. Click on a post to view details
6. Test deleting a post

### Test 3: Telegram Bot

1. Make sure the bot is running
2. Open Telegram and find your bot
3. Send `/start` - you should receive a welcome message
4. Send `/post` - bot should ask for keywords
5. Send some keywords (e.g., "travel vietnam")
6. Bot should:
   - Generate content using Gemini AI
   - Save post to backend
   - Display generated posts
   - Post to Facebook (if cookies are configured)

## Step 6: Using Docker (Alternative)

If you prefer Docker:

1. **Update `.env` file** with your values
2. **Start all services:**
```bash
docker-compose up -d
```

3. **View logs:**
```bash
docker-compose logs -f
```

4. **Stop services:**
```bash
docker-compose down
```

## Troubleshooting

### MongoDB Connection Issues

- Ensure MongoDB is running: `mongosh` or check with `docker ps`
- Verify connection string in `.env` matches your MongoDB setup
- For Docker MongoDB: Use `mongodb://page_bot:password@localhost:27018/page-bot?authSource=page-bot`

### Backend Not Starting

- Check if port 3000 is available
- Verify all environment variables are set
- Check backend logs for errors

### Admin Dashboard Not Loading

- Ensure backend is running first
- Check browser console for errors
- Verify `VITE_BACKEND_API_URL` in `.env`

### Telegram Bot Not Responding

- Verify `BOT_TOKEN` is correct
- Check bot logs for errors
- Ensure backend API is accessible from bot
- Verify `API_KEY` matches between bot and backend

### CORS Errors

- Update `ADMIN_DASHBOARD_URL` in backend `.env` to match your dashboard URL
- Check backend CORS configuration in `apps/backend/src/main.ts`

## Quick Test Checklist

- [ ] MongoDB is running
- [ ] All environment variables are set
- [ ] Backend API responds on port 3000
- [ ] Can register and login via API
- [ ] Admin dashboard loads on port 3001
- [ ] Can login to admin dashboard
- [ ] Can view posts in admin dashboard
- [ ] Telegram bot responds to `/start`
- [ ] Telegram bot creates posts via `/post` command
- [ ] Posts appear in admin dashboard after creation

## Next Steps

Once everything is working:
1. Create your first admin user
2. Test the full workflow: Telegram bot → Backend → Admin Dashboard
3. Customize the admin dashboard UI as needed
4. Set up production environment variables
5. Deploy to your preferred hosting platform
