# Node.js 22 LTS base image
FROM node:22-alpine

# Instalar dependências de build para módulos nativos (sqlite3)
RUN apk add --no-cache python3 make g++ sqlite-dev

# Set working directory
WORKDIR /app

# Copy package files and install production dependencies
COPY package*.json ./
RUN npm install --production --legacy-peer-deps

# Copy application source code
COPY . .

# Ensure uploads and data folders exist
RUN mkdir -p uploads data

# Expose port 5000
EXPOSE 5000

# Environment variables
ENV PORT=5000
ENV NODE_ENV=production

# Start command
CMD ["npm", "start"]
