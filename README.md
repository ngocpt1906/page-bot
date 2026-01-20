# Page Bot

A Turborepo monorepo containing a Telegram bot, NestJS backend API, and React admin dashboard. The bot automates content generation using Google's Generative AI (Gemini) and posts to Facebook groups using Puppeteer.

## Architecture

This project uses [Turborepo](https://turbo.build/repo) to manage a monorepo with three applications:

- **telegram-bot**: Telegram bot that generates content and posts to Facebook
- **backend**: NestJS REST API for CRUD operations and authentication
- **admin-dashboard**: React admin interface for managing posts

## Project Structure

```
page-bot/
├── apps/
│   ├── telegram-bot/     # Telegram bot application
│   ├── backend/          # NestJS backend API
│   └── admin-dashboard/  # React admin dashboard
├── packages/             # Shared packages (if needed)
├── turbo.json           # Turborepo configuration
└── package.json         # Root workspace configuration
```

## Features

- **AI-Powered Content Generation**: Uses Google Gemini (models/gemini-2.0-flash) to generate witty and engaging posts based on keywords
- **Automated Facebook Posting**: Automates the process of posting content to specified Facebook groups using Puppeteer
- **Telegram Interface**: Interact with the bot directly through Telegram commands
- **REST API**: NestJS backend with JWT authentication
- **Admin Dashboard**: React admin interface with shadcn/ui components
- **MongoDB Integration**: Stores user states and post history
- **Docker Support**: Easily containerized for deployment

## Prerequisites

- [Node.js](https://nodejs.org/) (>= 18.0.0)
- [MongoDB](https://www.mongodb.com/)
- [Yarn](https://yarnpkg.com/) (recommended) or npm
- [Docker](https://www.docker.com/) (optional, for containerized deployment)

## Installation

1. **Clone the repository:**

   ```bash
   git clone https://github.com/ngocpt1906/page-bot.git
   cd page-bot
   ```

2. **Install dependencies:**

   ```bash
   yarn install
   ```

3. **Create `.env` file:**

   Copy `.env.example` to `.env` and fill in the required values:

   ```bash
   cp .env.example .env
   ```

   Required environment variables:
   - `BOT_TOKEN`: Telegram bot token from @BotFather
   - `TELEGRAM_BOT_TOKEN`: Same as BOT_TOKEN (for FileHandler)
   - `GEMINI_API_KEY`: Google Generative AI API key
   - `MONGODB_URI`: MongoDB connection string
   - `FACEBOOK_C_USER`: Facebook cookie value
   - `FACEBOOK_XS`: Facebook cookie value
   - `JWT_SECRET`: Secret key for JWT tokens
   - `API_KEY`: API key for telegram bot to access backend

## Running the Applications

### Development Mode

Run all apps in development mode:

```bash
yarn dev
```

Or run individual apps:

```bash
# Backend only
cd apps/backend
yarn dev

# Telegram bot only
cd apps/telegram-bot
yarn dev

# Admin dashboard only
cd apps/admin-dashboard
yarn dev
```

### Production Build

Build all apps:

```bash
yarn build
```

Start all apps:

```bash
yarn start
```

### Using Docker

Run all services using Docker Compose:

```bash
docker-compose up -d
```

This will start:
- MongoDB on port 27018
- Backend API on port 3000
- Admin Dashboard on port 3001
- Telegram Bot (no exposed port)

## Applications

### Telegram Bot (`apps/telegram-bot`)

The Telegram bot handles user interactions and content generation.

**Commands:**
- `/start` - Welcome message
- `/post` - Start post creation workflow

**Workflow:**
1. User sends `/post` command
2. Bot asks for keywords
3. Bot generates content using Gemini AI
4. Bot saves post to backend API
5. Bot posts to Facebook group

### Backend API (`apps/backend`)

NestJS REST API providing:

**Endpoints:**
- `POST /auth/register` - Register new user
- `POST /auth/login` - Login and get JWT token
- `GET /posts` - List all posts (requires JWT)
- `GET /posts/:id` - Get single post (requires JWT)
- `POST /posts` - Create post (requires API key)
- `PATCH /posts/:id` - Update post (requires JWT)
- `DELETE /posts/:id` - Delete post (requires JWT)

**Authentication:**
- JWT tokens for admin dashboard
- API keys for telegram bot

### Admin Dashboard (`apps/admin-dashboard`)

React admin interface built with:
- Vite + React + TypeScript
- shadcn/ui components
- React Query for data fetching
- React Router for navigation

**Features:**
- Login/authentication
- View all posts
- View post details
- Delete posts

Access at: `http://localhost:3001`

## Development

### Adding a New App

1. Create directory in `apps/`
2. Add package.json with workspace name `@page-bot/your-app`
3. Update root `package.json` workspaces if needed
4. Add build configuration to `turbo.json`

### Shared Code

Place shared code in `packages/` directory if needed.

## Migration from Monorepo

The project has been migrated from a single TypeScript application to a Turborepo structure:

- **Before**: Single `src/` directory with all code
- **After**: Separate apps for bot, backend, and dashboard

Key changes:
- MongoDB CRUD operations moved to backend API
- Telegram bot now uses HTTP API instead of direct DB access
- New admin dashboard for post management
- JWT authentication for admin access
- API key authentication for bot access

## Troubleshooting

### MongoDB Connection Issues

Ensure MongoDB is running and the connection string in `.env` is correct.

### Puppeteer Issues

If running in Docker, ensure the Dockerfile includes all required dependencies for Chromium.

### CORS Issues

Update `ADMIN_DASHBOARD_URL` in backend `.env` to match your admin dashboard URL.

## License

MIT

## Author

Lucas Phan <49260650+ngocpt1906@users.noreply.github.com>
