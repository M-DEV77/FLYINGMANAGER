# Node.js 18 base image
FROM node:18-alpine

# Set working directory
WORKDIR /app

# Copy package files and install production dependencies
COPY package*.json ./
RUN npm install --production

# Copy application source code
COPY . .

# Expose port 5000
EXPOSE 5000

# Environment variables
ENV PORT=5000
ENV NODE_ENV=production

# Start command
CMD ["npm", "start"]
