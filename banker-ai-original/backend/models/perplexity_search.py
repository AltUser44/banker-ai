from __future__ import annotations
from pydantic import BaseModel, Field

# ORIGINAL VERSION - Basic search models before additional acquirer type annotations were introduced.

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
    company_profile: CompanyProfile
    search_results: list[SearchResult]