FROM node:20-slim

WORKDIR /usr/src/app

# Copy package files
COPY package.json yarn.lock ./
COPY apps/backend/package.json ./apps/backend/

# Install dependencies
RUN yarn install --frozen-lockfile

# Copy backend source
COPY apps/backend ./apps/backend
COPY tsconfig.json ./

# Build backend
WORKDIR /usr/src/app/apps/backend
RUN yarn build

# Expose port
EXPOSE 3000

# Start the application
CMD ["yarn", "start:prod"]
