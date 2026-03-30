import os
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

# ENVIRONMENT DEFINITION
ENV = os.getenv("ENV") or "development"

# ANTHROPIC VARIABLES
ANTHROPIC_API_KEY = os.getenv("ANTHROPIC_API_KEY") or "derp-api-key"

# PERPLEXITY VARIABLES
PERPLEXITY_API_KEY = os.getenv("PERPLEXITY_API_KEY") or "derp-api-key"
