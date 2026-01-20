FROM node:20-slim as builder

WORKDIR /usr/src/app

# Copy package files
COPY package.json yarn.lock ./
COPY apps/admin-dashboard/package.json ./apps/admin-dashboard/

# Install dependencies
RUN yarn install --frozen-lockfile

# Copy admin-dashboard source
COPY apps/admin-dashboard ./apps/admin-dashboard

# Build admin-dashboard
WORKDIR /usr/src/app/apps/admin-dashboard
RUN yarn build

# Production stage
FROM nginx:alpine

COPY --from=builder /usr/src/app/apps/admin-dashboard/dist /usr/share/nginx/html

COPY apps/admin-dashboard/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 3001

CMD ["nginx", "-g", "daemon off;"]
