# Use Node.js LTS version
FROM node:20-slim

# Install dependencies for Puppeteer
RUN apt-get update && apt-get install -y \
    chromium \
    fonts-ipafont-gothic \
    fonts-wqy-zenhei \
    fonts-thai-tlwg \
    fonts-kacst \
    fonts-symbola \
    fonts-noto \
    fonts-freefont-ttf \
    --no-install-recommends \
    && rm -rf /var/lib/apt/lists/*

# Set environment variables for Puppeteer
ENV PUPPETEER_SKIP_CHROMIUM_DOWNLOAD=true
ENV PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium

# Create app directory
WORKDIR /usr/src/app

# Copy package files
COPY package.json yarn.lock ./
COPY apps/telegram-bot/package.json ./apps/telegram-bot/

# Install app dependencies
RUN yarn install --frozen-lockfile

# Copy app source
COPY apps/telegram-bot ./apps/telegram-bot
COPY tsconfig.json ./

# Build TypeScript
WORKDIR /usr/src/app/apps/telegram-bot
RUN yarn build

# Start the application
CMD ["yarn", "start"]
