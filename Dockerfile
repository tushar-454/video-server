# Use official Node.js image (Debian-based for better compatibility)
FROM node:24.11.1

# Set working directory in container
WORKDIR /app

# Copy package files first for better caching
COPY package*.json ./

# Install dependencies with exact versions from package-lock.json
RUN npm ci --production

# Copy application files
COPY server.js ./
COPY public ./public

# Create a default .env file if not exists (will be overridden by volume mount)
COPY .env.example .env

# Expose the port
EXPOSE 3000

# Set environment variables (can be overridden)
ENV PORT=3000
ENV VIDEO_DIR=/media

# Start the application
CMD ["node", "server.js"]
