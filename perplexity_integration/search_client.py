from __future__ import annotations
import json, os, pathlib
import requests
from pydantic import BaseModel, Field, ValidationError
from dotenv import load_dotenv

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

class SearchEnvelope(BaseModel):
    search_results: list[SearchResult]

# -------------------------------------------------------------------------------
# 2. CLIENT - Simple but effective acquirer discovery
# -------------------------------------------------------------------------------
load_dotenv()
_PPLX_URL = "https://api.perplexity.ai/chat/completions"
_PPLX_MODEL = "sonar-pro"

class PerplexitySearchClient:
    def __init__(
        self,
        api_key: str | None = None,
        model: str = _PPLX_MODEL,
        mock_path: str | pathlib.Path = "mock_results.json",
        use_mock_if_error: bool = True,
    ):
        self.api_key = api_key or os.getenv("PERPLEXITY_API_KEY")
        self.model = model
        self.mock_path = pathlib.Path(mock_path)
        self.use_mock = use_mock_if_error

    def discover_acquirers(
        self,
        profile: CompanyProfile | dict,
        top_k: int = 12,
        dbg: bool = False
    ) -> SearchEnvelope:
        """Main method: takes company profile, returns list of potential acquirers"""
        # Convert dict to model if needed
        if isinstance(profile, dict):
            profile = CompanyProfile.model_validate(profile)
        # Build the search payload
        payload = self._create_search_payload(profile, top_k)
        if dbg:
            print("Prompt sent to Perplexity:")
            print(payload["messages"][-1]["content"])
            print("-" * 50)
        try:
            # Ensure API key is clean ASCII
            clean_api_key = str(self.api_key).encode('ascii', 'ignore').decode('ascii')
            # Call Perplexity API with proper encoding
            response = requests.post(
                _PPLX_URL,
                headers={
                    "Authorization": f"Bearer {clean_api_key}",
                    "Content-Type": "application/json",
                    "Accept": "application/json",
                },
                json=payload,
                timeout=60,
            )
            response.raise_for_status()
            content = response.json()["choices"][0]["message"]["content"]
        except Exception as e:
            print(f"[WARNING] Perplexity API failed: {e}")
            if self.use_mock and self.mock_path.exists():
                content = self.mock_path.read_text()
                print("[INFO] Using mock data instead")
            else:
                # Provide inline mock data for testing
                print(f"[WARNING] Perplexity API failed: {e}")
                content = f"[WARNING] Perplexity API failed: {e}"
        # Parse and return results
        return self._parse_response(content)

    def _create_search_payload(self, profile: CompanyProfile, top_k: int) -> dict:
        """Create the search prompt based on proven investment banking queries"""
        # Format company details
        company_info = [
            f"Company: {profile.company_name}",
            f"Industry: {profile.industry}",
            f"Business: {profile.business_description}",
        ]
        # Add financial info if available
        if any([profile.revenue_current, profile.revenue_ttm, profile.ebitda]):
            company_info.append("Financials:")
            if profile.revenue_current:
                company_info.append(f" - Current Revenue: ${profile.revenue_current:,.0f}")
            if profile.revenue_ttm:
                company_info.append(f" - TTM Revenue: ${profile.revenue_ttm:,.0f}")
            if profile.ebitda:
                company_info.append(f" - EBITDA: ${profile.ebitda:,.0f}")
        # Add other details
        if profile.headcount:
            company_info.append(f"Employees: {profile.headcount:,}")
        if profile.funding_stage:
            company_info.append(f"Stage: {profile.funding_stage}")
        if profile.valuation:
            company_info.append(f"Valuation: ${profile.valuation:,.0f}")
        if profile.headquarters:
            company_info.append(f"Headquarters: {profile.headquarters}")
        company_brief = "\n".join(company_info)
        # Create the prompt - based on real investment banking research patterns
        prompt = f"""{company_brief}\nTASK: Find {top_k} potential acquirers for this company. Include a mix of:\n1. STRATEGIC BUYERS (6-8 companies):\n - Direct competitors seeking market share\n - Large companies in adjacent industries\n - Companies that could benefit from these capabilities\n - International players seeking US market entry\n2. PRIVATE EQUITY FIRMS (3-4 firms):\n - Firms with sector expertise in {profile.industry}\n - Deal size appropriate for this company\n - Recent investments in similar businesses\n3. NON-OBVIOUS BUYERS (1-2 companies):\n - Cross-industry buyers who could leverage the technology\n - Companies with strategic gaps this acquisition would fill\nFor EACH acquirer, provide:\n - acquirer_name: Company/firm name\n - acquirer_type: \"Strategic\" OR \"Private Equity\" OR \"Financial Buyer\"\n - industry_focus: Primary industry/sector focus\n - recent_acquisitions: List of 1-3 recent acquisitions (company names only)\nFocus on companies with proven M&A activity and realistic acquisition capacity. Return ONLY valid JSON matching the specified schema."""
        # Get JSON schema for structured response
        schema = SearchEnvelope.model_json_schema()
        return {
            "model": self.model,
            "messages": [
                {
                    "role": "system",
                    "content": "You are an expert investment banker specializing in M&A research. Respond only with valid JSON."
                },
                {
                    "role": "user",
                    "content": prompt
                },
            ],
            "response_format": {
                "type": "json_schema",
                "json_schema": {"schema": schema},
            },
            "web_search_options": {"search_context_size": "medium"},
        }

    def _parse_response(self, raw_content: str) -> SearchEnvelope:
        """Parse the JSON response from Perplexity"""
        try:
            data = json.loads(raw_content)
            return SearchEnvelope(**data)
        except (json.JSONDecodeError, ValidationError) as e:
            raise ValueError(f"Invalid JSON response from Perplexity: {e}") from e 