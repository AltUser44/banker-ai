import json
import os
import sys
import instructor
from anthropic import Anthropic
from dotenv import load_dotenv
from config import ANTHROPIC_API_KEY

# ORIGINAL VERSION - Basic narrative generation before any batching or caching optimizations.
# Results are returned as-is from Claude without post-processing.
from models.narrative_generation import NarrativeInput, NarrativeOutput

load_dotenv()

def load_prompts():
    """Load prompts from JSON file"""
    prompts_path = os.path.join(os.path.dirname(__file__), "..", "..", "prompts", "prompts.json")
    with open(prompts_path, 'r') as f:
        return json.load(f)

# Initialize client
client = instructor.from_anthropic(Anthropic(api_key=ANTHROPIC_API_KEY))

def load_analysis_from_json(filepath: str) -> NarrativeInput:
    """Load acquirer analysis data from JSON file."""
    with open(filepath, 'r') as f:
        data = json.load(f)
    return NarrativeInput.model_validate(data)

def generate_narratives(input_data: NarrativeInput) -> NarrativeOutput:
    """Generate compelling acquisition narratives using Claude."""
    
    # Load prompts
    prompts = load_prompts()
    narrative_prompt = prompts["narrative_generation"]
    
    # Get top acquirers
    top_acquirers = input_data.analyzed_acquirers[:input_data.top_k]
    
    # Format prompt template
    user_prompt = narrative_prompt["user_template"].format(
        company_name=input_data.company_profile.company_name,
        company_profile=input_data.company_profile.model_dump_json(),
        acquirer_analysis=[acq.model_dump() for acq in top_acquirers]
    )
    
    result = client.messages.create(
        model="claude-sonnet-4-20250514",
        max_tokens=4000,
        response_model=NarrativeOutput,
        messages=[
            {"role": "system", "content": narrative_prompt["system"]},
            {"role": "user", "content": user_prompt}
        ], 
        temperature = 0
    )
    
    return result

if __name__ == "__main__":
    if len(sys.argv) != 2:
        print("Usage: python narrative_generation.py <acquirer_analysis_output.json>")
        sys.exit(1)
    
    input_data = load_analysis_from_json(sys.argv[1])
    result = generate_narratives(input_data)
    
    # Save output
    output_path = os.path.join(os.path.dirname(__file__), "..", "io_files", "acquirer_narratives.json")
    with open(output_path, "w") as f:
        json.dump(result.model_dump(), f, indent=2)
    
    print(result.model_dump_json(indent=2))