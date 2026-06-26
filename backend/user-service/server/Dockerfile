FROM node:22-alpine AS builder

WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm install

# Copy source code and compile
COPY . .
RUN npm run build

# Production stage
FROM node:22-alpine

WORKDIR /app
ENV NODE_ENV=production

# Install production dependencies only
COPY package*.json ./
RUN npm install --omit=dev

# Copy compiled code
COPY --from=builder /app/dist ./dist

# Expose port
EXPOSE 4002

ENV PORT=4002

# Start compiled server
CMD ["npm", "start"]
