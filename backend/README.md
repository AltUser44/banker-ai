# Banker AI Backend

This is the backend API for the Banker AI M&A Intelligence Platform.

## Getting Started

### 1. Install Dependencies

Make sure you have Python 3.8+ installed. Then, install dependencies:

```bash
cd backend/
pip install -r requirements.txt
```

### 2. Run the API Server

Start the API server with:

```bash
uvicorn api_server:app --host 0.0.0.0 --port 8000
```

By default, the server runs on `http://localhost:8000`.

## Main Endpoint

### `/discover-acquirers` (POST)

Accepts a JSON payload describing a company profile and returns a list of potential acquirers.

#### Example Request

```
POST http://localhost:8000/discover-acquirers
Content-Type: application/json

{
  "company_name": "Grubhub",
  "industry": "Food Delivery & Logistics",
  "business_description": "Online food delivery platform connecting restaurants with customers through mobile app and web platform",
  "revenue_current": 2000000000,
  "revenue_ttm": 2100000000,
  "ebitda": 150000000,
  "headcount": 2800,
  "funding_stage": "Public",
  "valuation": 8500000000,
  "headquarters": "Chicago, IL"
}
```

#### Example Response

```
{
  "search_results": [
    {
      "acquirer_name": "Uber",
      "acquirer_type": "Strategic",
      "industry_focus": "Food Delivery, Mobility",
      "recent_acquisitions": ["Postmates", "Drizly"]
    },
    ...
  ]
}
```

## Notes
- You can modify or add company profiles and acquirer data in the `lib/io_files/` directory.
- For development/testing, see `input_examples/` and `output_examples/`.

---
For more details, see the code in `api_server.py` and the `lib/` directory.