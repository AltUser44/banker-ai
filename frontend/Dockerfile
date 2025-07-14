FROM node:20-alpine

# Set the working directory in the container
WORKDIR /app

# Copy dependency config files, and install dependencies
COPY package.json pnpm-lock.yaml* package-lock.json* yarn.lock* ./
RUN npm install --legacy-peer-deps

# Copy the rest of the application code, and build it
COPY . .
RUN npm run build

# Expose the port the app runs on within the container
EXPOSE 3000

# Start the application
CMD ["npm", "start"]
