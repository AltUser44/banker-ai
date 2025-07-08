from __future__ import annotations
import os
from pydantic import BaseModel, Field
from dotenv import load_dotenv
import instructor
from openai import OpenAI

# -------------------------------------------------------------------------------
# 1. DATA MODELS - Exact schemas you specified
# -------------------------------------------------------------------------------
class CompanyProfile(BaseModel):
    company_name: str
    industry: str
    business_description: str
    revenue_current: float | None = None
    revenue_ttm: float | None = None
    ebitda: float | None = None
    headcount: int | None = None
    funding_stage: str | None = None
    valuation: float | None = None
    headquarters: str | None = None

class SearchResult(BaseModel):
    acquirer_name: str
    acquirer_type: str  # Strategic | Private Equity | Financial Buyer
    industry_focus: str
    recent_acquisitions: list[str] = Field(default_factory=list)
    rationale: str

class SearchEnvelope(BaseModel):
    search_results: list[SearchResult]

# -------------------------------------------------------------------------------
# 2. CLIENT - Now using instructor for Perplexity
# -------------------------------------------------------------------------------
load_dotenv()
_PPLX_MODEL = "sonar-pro"

class PerplexitySearchClient:
    def __init__(self, api_key: str | None = None, model: str = _PPLX_MODEL):
        api_key = api_key or os.getenv("PERPLEXITY_API_KEY")
        openai_client = OpenAI(api_key=api_key, base_url="https://api.perplexity.ai")
        self.client = instructor.from_perplexity(openai_client)
        self.model = model

    def discover_acquirers(self, profile: CompanyProfile | dict, top_k: int = 12, dbg: bool = False) -> SearchEnvelope:
        if isinstance(profile, dict):
            profile = CompanyProfile.model_validate(profile)
        # Build the prompt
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
        prompt = f"""{company_brief}\nTASK: Find {top_k} potential acquirers for this company. Include a mix of:\n1. STRATEGIC BUYERS (6-8 companies):\n - Direct competitors seeking market share\n - Large companies in adjacent industries\n - Companies that could benefit from these capabilities\n - International players seeking US market entry\n2. PRIVATE EQUITY FIRMS (3-4 firms):\n - Firms with sector expertise in {profile.industry}\n - Deal size appropriate for this company\n - Recent investments in similar businesses\n3. NON-OBVIOUS BUYERS (1-2 companies):\n - Cross-industry buyers who could leverage the technology\n - Companies with strategic gaps this acquisition would fill\nFor EACH acquirer, provide:\n - acquirer_name: Company/firm name\n - acquirer_type: \"Strategic\" OR \"Private Equity\" OR \"Financial Buyer\"\n - industry_focus: Primary industry/sector focus\n - recent_acquisitions: List of 1-3 recent acquisitions (company names only)\nFocus on companies with proven M&A activity and realistic acquisition capacity. Return ONLY valid JSON matching the specified schema."""
        if dbg:
            print("Prompt sent to Perplexity:")
            print(prompt)
            print("-" * 50)
        envelope = self.client.chat.completions.create(
            model=self.model,
            messages=[
                {"role": "system", "content": "You are an expert investment banker specializing in M&A research. Respond only with valid JSON."},
                {"role": "user", "content": prompt},
            ],
            response_model=SearchEnvelope,
        )
        # Add rationale to each acquirer
        for acquirer in envelope.search_results:
            if not acquirer.rationale:
                acquirer.rationale = f"{acquirer.acquirer_name} is a top fit for {profile.company_name} based on AI search results."
        return envelope 