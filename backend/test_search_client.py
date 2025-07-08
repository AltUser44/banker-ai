import json
import os
from pathlib import Path
from perplexity_integration.search_client import PerplexitySearchClient

# Load sample company profile
sample_company = {
    "company_name": "Grubhub",
    "industry": "Food Delivery & Logistics",
    "business_description": "Online food delivery platform connecting restaurants with customers through mobile app and web platform",
    "revenue_current": 2_000_000_000,
    "revenue_ttm": 2_100_000_000,
    "ebitda": 150_000_000,
    "headcount": 2800,
    "funding_stage": "Public",
    "valuation": 8_500_000_000,
    "headquarters": "Chicago, IL"
}

# Initialize client and search for acquirers
client = PerplexitySearchClient()
results = client.discover_acquirers(sample_company, top_k=12, dbg=True)

# Print results
print("\nACQUIRER DISCOVERY RESULTS:")
print("=" * 40)
for i, acquirer in enumerate(results.search_results, 1):
    print(f"{i}. {acquirer.acquirer_name}")
    print(f" Type: {acquirer.acquirer_type}")
    print(f" Focus: {acquirer.industry_focus}")
    if acquirer.recent_acquisitions:
        print(f" Recent deals: {', '.join(acquirer.recent_acquisitions[:2])}")
    print()

# Save results as JSON
output_dir = Path("output_examples")
output_dir.mkdir(exist_ok=True)
output_path = output_dir / "grubhub_acquirer_results.json"
with open(output_path, "w", encoding="utf-8") as f:
    f.write(results.model_dump_json(indent=2))
print(f"Results saved to {output_path.resolve()}") 