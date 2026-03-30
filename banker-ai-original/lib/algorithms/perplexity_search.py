from __future__ import annotations
import os
import json
from dotenv import load_dotenv
import instructor
from openai import OpenAI
from config import PERPLEXITY_API_KEY

# ORIGINAL VERSION - Basic Perplexity search client before result filtering or post-processing steps.
# The enhanced version may add deduplication or ranking on the returned acquirer list.
from models.perplexity_search import CompanyProfile, SearchResult, SearchEnvelope

# -------------------------------------------------------------------------------
# PROMPT LOADING
# -------------------------------------------------------------------------------
def load_prompts():
    """Load prompts from JSON file"""
    prompts_path = os.path.join(os.path.dirname(__file__), "..", "..", "prompts", "prompts.json")
    with open(prompts_path, 'r') as f:
        return json.load(f)

# -------------------------------------------------------------------------------
# PERPLEXITY CLIENT
# -------------------------------------------------------------------------------
load_dotenv()
_PPLX_MODEL = "sonar-pro"

class PerplexitySearchClient:
    def __init__(self, api_key: str | None = None, model: str = _PPLX_MODEL):
        api_key = api_key or PERPLEXITY_API_KEY
        openai_client = OpenAI(api_key=api_key, base_url="https://api.perplexity.ai")
        self.client = instructor.from_perplexity(openai_client)
        self.model = model

    def discover_acquirers(self, profile: CompanyProfile | dict, top_k: int = 12, dbg: bool = False) -> SearchEnvelope:
        if isinstance(profile, dict):
            profile = CompanyProfile.model_validate(profile)
        
        # Load prompts
        prompts = load_prompts()
        acquirer_prompt = prompts["perplexity_acquirer_discovery"]
        
        # Build company brief
        company_info = [
            f"Company: {profile.company_name}",
            f"Industry: {profile.industry}",
            f"Business: {profile.business_description}",
        ]
        
        if any([profile.revenue_current, profile.revenue_ttm, profile.ebitda]):
            company_info.append("Financials:")
            if profile.revenue_current:
                company_info.append(f" - Current Revenue: ${profile.revenue_current:,.0f}")
            if profile.revenue_ttm:
                company_info.append(f" - TTM Revenue: ${profile.revenue_ttm:,.0f}")
            if profile.ebitda:
                company_info.append(f" - EBITDA: ${profile.ebitda:,.0f}")
        
        if profile.headcount:
            company_info.append(f"Employees: {profile.headcount:,}")
        if profile.funding_stage:
            company_info.append(f"Stage: {profile.funding_stage}")
        if profile.valuation:
            company_info.append(f"Valuation: ${profile.valuation:,.0f}")
        if profile.headquarters:
            company_info.append(f"Headquarters: {profile.headquarters}")
        
        company_brief = "\n".join(company_info)
        
        # Format prompt template
        user_prompt = acquirer_prompt["user_template"].format(
            company_brief=company_brief,
            top_k=top_k,
            industry=profile.industry
        )

        if dbg:
            print("Prompt sent to Perplexity:")
            print(user_prompt)
            print("-" * 50)

        envelope = self.client.chat.completions.create(
            model=self.model,
            messages=[
                {"role": "system", "content": acquirer_prompt["system"]},
                {"role": "user", "content": user_prompt},
            ],
            response_model=SearchEnvelope,
            temperature = 0
        )
        
        return SearchEnvelope(
            company_profile=profile,
            search_results=envelope.search_results
        )

if __name__ == "__main__":
    import sys
    
    # Load company profile
    input_path = os.path.join(os.path.dirname(__file__), "..", "io_files", "company_profile.json")
    with open(input_path, 'r') as f:
        company_data = json.load(f)
    
    # Initialize client and discover acquirers
    client = PerplexitySearchClient()
    result = client.discover_acquirers(company_data, dbg=True)
    
    # Save output
    output_path = os.path.join(os.path.dirname(__file__), "..", "io_files", "acquirer_list.json")
    with open(output_path, 'w') as f:
        json.dump(result.model_dump(), f, indent=2)
    
    print(f"Saved {len(result.search_results)} acquirers to {output_path}")
    print(result.model_dump_json(indent=2))