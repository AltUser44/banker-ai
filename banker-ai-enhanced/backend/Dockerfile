FROM python:3.11-slim

# Set the working directory in the container
WORKDIR /app

# Copy requirements file, and install dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy the rest of the application code (after requirements to optimize docker caching)
COPY . .

# Expose the port for the app
EXPOSE 8000

# Start the server
CMD ["uvicorn", "api_server:app", "--host", "0.0.0.0", "--port", "8000"] 