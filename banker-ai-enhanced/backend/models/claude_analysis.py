from pydantic import BaseModel
from typing import List

# Input Models
class CompanyProfile(BaseModel):
    company_name: str
    industry: str
    business_description: str
    revenue_current: float
    revenue_ttm: float
    ebitda: float
    headcount: int
    funding_stage: str
    valuation: float
    headquarters: str

class SearchResult(BaseModel):
    acquirer_name: str
    acquirer_type: str
    industry_focus: str
    recent_acquisitions: List[str]
    rationale: str

class InputData(BaseModel):
    company_profile: CompanyProfile
    search_results: List[SearchResult]

# Output Models
class AnalyzedAcquirer(BaseModel):
    name: str
    category: str  # Strategic|Private Equity|Financial Buyer
    fit_score: int
    rationale: str

class AcquirerAnalysis(BaseModel):
    company_profile: CompanyProfile
    analyzed_acquirers: List[AnalyzedAcquirer]