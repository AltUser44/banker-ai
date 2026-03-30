import json
import os
import sys
import instructor
from anthropic import Anthropic
from dotenv import load_dotenv
from config import ANTHROPIC_API_KEY

# ORIGINAL VERSION - Basic Claude analysis before sorting optimizations were added.
# The enhanced version sorts analyzed_acquirers by fit_score descending after Claude returns results.
from models.claude_analysis import InputData, AcquirerAnalysis

load_dotenv()

def load_prompts():
    """Load prompts from JSON file"""
    prompts_path = os.path.join(os.path.dirname(__file__), "..", "..", "prompts", "prompts.json")
    with open(prompts_path, 'r') as f:
        return json.load(f)

# Initialize client
client = instructor.from_anthropic(Anthropic(api_key=ANTHROPIC_API_KEY))

def load_input_from_json(filepath: str) -> InputData:
    """Load input data from JSON file."""
    with open(filepath, 'r') as f:
        data = json.load(f)
    return InputData.model_validate(data)

def analyze_acquirers(input_data: InputData) -> AcquirerAnalysis:
    """Analyze potential acquirers using Claude with structured output."""
    
    # Load prompts
    prompts = load_prompts()
    analysis_prompt = prompts["claude_strategic_analysis"]
    
    # Format prompt template
    user_prompt = analysis_prompt["user_template"].format(
        company_name=input_data.company_profile.company_name,
        company_profile=input_data.company_profile.model_dump_json(),
        acquirer_list=[result.model_dump() for result in input_data.search_results]
    )
    
    result = client.messages.create(
        model="claude-sonnet-4-20250514",
        max_tokens=8000,
        response_model=AcquirerAnalysis,
        messages=[
            {"role": "system", "content": analysis_prompt["system"]},
            {"role": "user", "content": user_prompt}
        ], 
        temperature = 0
    )
    
    # ORIGINAL VERSION: No sorting - results are returned in the order Claude provides them.
    # The enhanced version sorts here: result.analyzed_acquirers.sort(key=lambda x: x.fit_score, reverse=True)
    return result

if __name__ == "__main__":
    if len(sys.argv) != 2:
        print("Usage: python claude_analysis.py <input_data.json>")
        sys.exit(1)
    
    input_data = load_input_from_json(sys.argv[1])
    result = analyze_acquirers(input_data)
    
    # Save output for next module
    output_path = os.path.join(os.path.dirname(__file__), "..", "io_files", "acquirer_analysis.json")
    with open(output_path, 'w') as f:
        json.dump(result.model_dump(), f, indent=2)
    
    
    print(result.model_dump_json(indent=2))
