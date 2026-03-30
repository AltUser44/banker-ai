from pydantic import BaseModel, Field
from typing import List, Optional

# ORIGINAL VERSION - Basic narrative models before detailed per-field descriptions were added.
# The enhanced version adds rich Field() descriptions for each narrative output field.

# Input Models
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

class AnalyzedAcquirer(BaseModel):
    name: str
    category: str
    fit_score: int
    rationale: str

class NarrativeInput(BaseModel):
    company_profile: CompanyProfile
    analyzed_acquirers: List[AnalyzedAcquirer]
    top_k: int = Field(default=5)

# Output Models
class AcquirerNarrative(BaseModel):
    acquirer_name: str
    acquirer_category: str
    fit_score: int
    target_value_proposition: str = Field(description="What makes the target company valuable (2-3 sentences)")
    acquirer_specific_rationale: str = Field(description="Why this specific acquirer should buy, tailored to their strategy/needs")
    strategic_synergies: str = Field(description="Specific operational or market synergies")
    financial_synergies: str = Field(description="Specific financial benefits and cost savings")
    competitive_positioning: str = Field(description="How this acquisition positions acquirer vs competitors")
    timing_rationale: str = Field(description="Why now is the right time for this acquisition")

class NarrativeOutput(BaseModel):
    narratives: List[AcquirerNarrative]