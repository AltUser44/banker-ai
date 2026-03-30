from fastapi import FastAPI, HTTPException, Body
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from lib.algorithms.perplexity_search import PerplexitySearchClient
from models.perplexity_search import CompanyProfile, SearchEnvelope
from typing import Any
from lib.algorithms.narrative_generation import NarrativeInput, generate_narratives
from lib.algorithms.claude_analysis import InputData, analyze_acquirers

# ORIGINAL VERSION - Basic API server before advanced acquirer matching and normalization helpers.
# The enhanced version used a normalize() helper function and a dict-based acquirer_map for O(1) lookup.
# This version uses a simple nested loop for matching.
app = FastAPI()

# Allow CORS for local frontend development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Adjust in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class CompanyProfileRequest(BaseModel):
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

class RationaleRequest(BaseModel):
    company_profile: dict
    acquirer: dict

@app.post("/discover-acquirers")
def discover_acquirers(profile: CompanyProfileRequest) -> Any:
    # ORIGINAL VERSION - Simple linear acquirer matching without normalization or dict-based lookup
    try:
        client = PerplexitySearchClient()
        # Convert request to dict for the algorithms layer
        envelope: SearchEnvelope = client.discover_acquirers(profile.dict())
        
        from models.claude_analysis import InputData
        from lib.algorithms.claude_analysis import analyze_acquirers
        
        input_data = InputData(
            company_profile=profile.dict(),
            search_results=[acq.dict() for acq in envelope.search_results]
        )
        analysis = analyze_acquirers(input_data)
        
        # Simple nested loop to match acquirers by name - no normalization helper, no dict mapping
        enhanced_results = []
        for acq in envelope.search_results:
            fit_score = None
            rationale = acq.rationale if acq.rationale else "No detailed rationale available for this acquirer."
            
            # Basic linear search for a matching analyzed acquirer
            for analyzed in analysis.analyzed_acquirers:
                if analyzed.name == acq.acquirer_name:
                    fit_score = analyzed.fit_score
                    if analyzed.rationale:
                        rationale = analyzed.rationale
                    break
            
            enhanced_results.append({
                **acq.dict(),
                "fit_score": fit_score,
                "rationale": rationale
            })
        
        return {"search_results": enhanced_results}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/narrative-generation")
def narrative_generation(input_data: dict) -> Any:
    try:
        print("Received input_data:", input_data)  # Debug print
        narrative_input = NarrativeInput.model_validate(input_data)
        result = generate_narratives(narrative_input)
        return result.model_dump()
    except Exception as e:
        import traceback
        traceback.print_exc()  # Print full error traceback
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/claude-analysis")
def claude_analysis(input_data: dict) -> Any:
    try:
        # Validate and process input
        analysis_input = InputData.model_validate(input_data)
        result = analyze_acquirers(analysis_input)
        return result.model_dump()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/rationale-generation")
def rationale_generation(request: RationaleRequest) -> dict:
    # ORIGINAL VERSION - Simple static rationale string, no AI call
    company_profile = request.company_profile
    acquirer = request.acquirer
    rationale = f"{acquirer.get('acquirer_name')} is a top fit for {company_profile.get('company_name')} based on AI search results and strategic alignment."
    return {"rationale": rationale}
