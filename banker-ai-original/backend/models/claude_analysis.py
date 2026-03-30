from pydantic import BaseModel
from typing import List, Optional

# ORIGINAL VERSION - Basic data models before Optional fields and advanced validation were added.
# The enhanced version uses more permissive Optional types for all financial fields.

# Input Models
class CompanyProfile(BaseModel):
    company_name: str
    industry: str
    business_description: str
    # Basic financial fields - required in original version
    revenue_current: Optional[float] = None
    revenue_ttm: Optional[float] = None
    ebitda: Optional[float] = None
    headcount: Optional[int] = None
    funding_stage: Optional[str] = None
    valuation: Optional[float] = None
    headquarters: Optional[str] = None

class SearchResult(BaseModel):
    acquirer_name: str
    acquirer_type: str
    industry_focus: str
    recent_acquisitions: List[str]
    rationale: Optional[str] = None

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
