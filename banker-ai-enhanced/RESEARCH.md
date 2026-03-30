# PhD Research Reference: ML Approaches for Strategic M&A in Banking

**Paper Title**: Machine Learning Approaches for Identifying Strategic M&A Opportunities in the Banking Sector  
**Author**: Kester Pride Nkese  
**Institution**: Southern New Hampshire University  
**Date**: March 2026

---

## 1. MACHINE LEARNING MODELS

### 1.1 Logistic Regression (Baseline)
- **Purpose in M&A**: Binary classification — "is this company an acquisition target?" (y = 1/0)
- **Mathematical form**: P(y=1|x) = 1 / (1 + e^-(β₀ + β₁x₁ + ... + βₙxₙ))
- **Strengths**: Interpretable coefficients (important in regulated finance), low computational cost, works well with small labeled datasets
- **Limitations**: Assumes linear decision boundary, poor with non-linear financial relationships (e.g., EBITDA margin cliff effects), sensitive to multicollinearity among financial ratios
- **Key paper**: Palepu (1986) — *"Predicting Takeover Targets: A Methodological and Empirical Analysis"* — foundational use of logit regression for acquisition prediction using financial ratios
- **Feature set for banking M&A**: Leverage ratio, Tier 1 capital ratio, Return on Assets (ROA), Price-to-Book ratio, Non-Performing Loan (NPL) ratio, efficiency ratio

### 1.2 Random Forest
- **Architecture**: Ensemble of decision trees via bagging (Bootstrap Aggregating) + random feature subsampling at each split
- **Key hyperparameters**: `n_estimators` (100–500), `max_depth`, `min_samples_split`, `max_features` (typically sqrt(p) for classification)
- **Strengths for M&A**:
  - Handles mixed feature types (financial ratios + categorical sector data)
  - Built-in feature importance ranking (Gini impurity / permutation importance)
  - Robust to outliers (extreme EBITDA values, one-time write-downs)
  - No assumption of normality — critical since financial data is fat-tailed
- **Evidence of outperformance**: Bargeron et al. (2008) found tree-based methods outperform logit for target prediction due to interaction capture
- **Out-of-Bag (OOB) error**: Provides unbiased error estimate without separate validation set — valuable with small M&A datasets

### 1.3 XGBoost (eXtreme Gradient Boosting)
- **Architecture**: Sequential additive tree model — each tree corrects residuals of previous: F_m(x) = F_{m-1}(x) + η · h_m(x)
- **Key innovations over standard GBM**:
  - Regularization (L1/L2) to prevent overfitting
  - Second-order gradient approximation (Taylor expansion)
  - Column subsampling (similar to RF)
  - Sparse-aware split finding for missing financial data
- **Key hyperparameters**: `learning_rate` (η = 0.01–0.3), `max_depth` (3–6), `subsample`, `colsample_bytree`, `n_estimators`
- **Why it dominates financial ML**: Won majority of Kaggle structured data competitions 2015–2020; financial data is tabular and structured
- **SHAP values** (SHapley Additive exPlanations): Use with XGBoost to explain individual predictions — essential for regulatory compliance (model explainability) and for justifying M&A recommendations to clients
- **Reference**: Chen & Guestrin (2016) — *"XGBoost: A Scalable Tree Boosting System"* — KDD 2016

### 1.4 Additional Models Worth Including in Your Paper

| Model | Relevance to M&A |
|---|---|
| **Support Vector Machines (SVM)** | Effective in small high-dimensional datasets (many financial ratios, few deals) |
| **Neural Networks (MLP)** | Capture deep non-linear patterns; requires more data |
| **LightGBM** | Faster than XGBoost, leaf-wise growth, handles large feature sets |
| **CatBoost** | Native categorical handling (sector codes, geography, deal type) |
| **Survival Analysis (Cox PH)** | Predicts *when* a company gets acquired, not just *if* |
| **Graph Neural Networks (GNNs)** | Model corporate ownership networks and supply chain relationships |

### 1.5 Model Evaluation Metrics (Must Include in PhD Paper)
- **AUC-ROC**: Area under the curve — most used for imbalanced M&A datasets (few actual acquisitions vs. all public companies)
- **Precision-Recall AUC**: More informative than ROC-AUC when positive class (acquisitions) is rare
- **F1 Score**: F1 = 2 × (Precision × Recall) / (Precision + Recall)
- **Matthews Correlation Coefficient (MCC)**: More robust than F1 for imbalanced classes
- **Brier Score**: Probabilistic calibration — are predicted probabilities meaningful for valuation?
- **Class imbalance handling**: SMOTE (Synthetic Minority Oversampling), class weights, threshold optimization

---

## 2. FINANCIAL & BANKING DOMAIN KNOWLEDGE

### 2.1 Key Financial Ratios Used as ML Features

**Valuation Ratios**
- **EV/EBITDA** (Enterprise Value / Earnings Before Interest, Taxes, Depreciation & Amortization): Primary M&A valuation multiple. Banking sector typical range: 6x–14x for regional banks. The system explicitly uses EBITDA as an input field.
- **Price-to-Book (P/B)**: Critical for bank stocks — banks below 1.0x P/B are often undervalued acquisition targets
- **Price-to-Earnings (P/E)**: Acquisition premium commonly 20–40% above market P/E
- **EV/Revenue**: Used for growth-stage targets with negative EBITDA

**Profitability Ratios**
- **Return on Assets (ROA)**: Net Income / Total Assets. >1% considered strong for U.S. banks
- **Return on Equity (ROE)**: Net Income / Shareholders' Equity. 10–15% typical target range
- **Net Interest Margin (NIM)**: (Interest Income − Interest Expense) / Average Earning Assets. Key bank-specific metric
- **Efficiency Ratio**: Non-interest Expense / Revenue. Lower is better; <60% considered well-run

**Risk Ratios (Banking-Specific)**
- **Tier 1 Capital Ratio**: Core equity capital / Risk-weighted assets. Regulatory minimum: 6% (Basel III)
- **Common Equity Tier 1 (CET1)**: Strictest measure of bank capital adequacy
- **Non-Performing Loan (NPL) Ratio**: NPLs / Total Loans. >3% signals distress — potential target
- **Loan-to-Deposit Ratio (LDR)**: Measures liquidity; >100% indicates funding risk
- **Provision Coverage Ratio**: Loan loss reserves / NPLs

**Leverage & Size**
- **Debt-to-Equity**: High leverage → distressed target or strategic buyer
- **Total Assets**: Proxy for bank "size" — regulatory treatment differs above $250B (SIFI classification)
- **Market Capitalization**: Filter for deal feasibility

### 2.2 EBITDA in M&A Context (Deep Dive)

**Definition**: EBITDA = Net Income + Interest + Taxes + Depreciation + Amortization

**Why EBITDA is central to this research**:
- The system directly captures EBITDA as an input feature (`ebitda: float`)
- It normalizes across capital structures (useful when comparing leveraged vs. unlevered companies)
- Used to calculate acquisition premiums and deal multiples

**EBITDA Variants Relevant to M&A**:
- **Adjusted EBITDA**: Removes one-time items (restructuring, executive compensation, stock-based comp). Buyers always negotiate this
- **EBITDA Margin** = EBITDA / Revenue: Signals operational efficiency
- **LTM EBITDA** (Last Twelve Months): Standard for deal valuation
- **NTM EBITDA** (Next Twelve Months, Forward): Used in growth-stage deals

**Important caveat for banking**: Banks use different profitability metrics because interest is their core business. For banks, analysts typically use **Price-to-Earnings** and **Price-to-Book** rather than EV/EBITDA, since "interest expense" is operational, not a capital structure choice. The paper should address this nuance.

**EBITDA in Deal Structuring**:
- **Debt capacity**: Typical leverage covenant: 4–6x Net Debt / EBITDA
- **LBO feasibility**: PE firms look for companies where 3x–5x EBITDA can service debt from free cash flow
- **Earnout structures**: Often tied to EBITDA milestones post-acquisition

### 2.3 M&A Process & Deal Lifecycle

**Pre-Deal Phase** (where the ML system operates):
1. Target screening (ML model + Perplexity search)
2. Strategic fit assessment (Claude scoring: Strategic Alignment, Financial Capacity, Market Synergies, Integration Feasibility, Acquisition History)
3. Initial approach / NDA
4. Letter of Intent (LOI) / Term Sheet

**Due Diligence Phase**:
- Financial DD: Quality of Earnings (QoE) report — validates EBITDA adjustments
- Legal DD: Litigation, IP, regulatory compliance
- Operational DD: Technology stack, human capital
- Commercial DD: Market position, customer concentration

**Deal Execution**:
- Definitive Agreement (Purchase Agreement)
- Regulatory approvals (DOJ antitrust, OCC/Fed/FDIC for bank deals)
- Shareholder vote (public companies)
- Closing conditions & representations

**Deal Structures**:
- **Stock Purchase**: Acquirer buys all shares — assumes all liabilities
- **Asset Purchase**: Acquirer selects specific assets/liabilities — cleaner but complex
- **Merger**: Statutory merger — can be forward or reverse triangular
- **Leveraged Buyout (LBO)**: PE-driven; uses target's cash flow to service acquisition debt

### 2.4 M&A in Banking: Regulatory Framework

**U.S. Bank M&A Regulators**:
- **OCC** (Office of the Comptroller of the Currency): National bank charter approvals
- **Federal Reserve**: BHC acquisitions, systemic risk review
- **FDIC**: State non-member bank acquisitions
- **DOJ / FTC**: Antitrust review — market concentration (Herfindahl-Hirschman Index, HHI)

**Basel III / IV Capital Requirements**: Acquirers must demonstrate post-merger capital adequacy. Key constraint in bank M&A — limits deal leverage

**Community Reinvestment Act (CRA)**: Bank mergers require satisfactory CRA rating — community impact assessment

**SIFI Designation**: Systemically Important Financial Institution — above $100B (enhanced prudential standards), above $250B (full SIFI). Acquisition that crosses these thresholds triggers enhanced scrutiny.

**Dodd-Frank Act implications**: Enhanced regulation for banks >$50B (now >$100B post-EGRRCPA 2018)

### 2.5 M&A Deal Rationale Categories (Maps to Claude Scoring System)

| Rationale Type | Description | System Feature |
|---|---|---|
| **Horizontal Integration** | Competitor acquisition for scale | Strategic Alignment score |
| **Vertical Integration** | Acquire supplier/distributor | Market Synergies score |
| **Geographic Expansion** | Enter new markets | Market Synergies score |
| **Technology Acquisition** | Acquire IP/talent | Integration Feasibility score |
| **Financial Buyer (PE)** | Return-driven, leverage-based | Financial Capacity score |
| **Distressed Acquisition** | Discount purchase of struggling firm | NPL ratio, leverage ratios |

---

## 3. LARGE LANGUAGE MODELS (LLMs) & AI SYSTEMS

### 3.1 Claude (Anthropic) — Core LLM

**Model Used**: `claude-sonnet-4-20250514`

**Anthropic's Constitutional AI**: Claude is trained using RLHF + Constitutional AI — a technique where the model self-critiques outputs against a set of principles. This produces more reliable, less hallucinated structured outputs — critical for financial analysis.

**Structured Output via `instructor` library**: The system uses `instructor.from_anthropic()` which patches the Anthropic client to enforce Pydantic schema compliance through multi-shot prompting + retry logic. This is essential for financial applications where JSON schema adherence (e.g., `fit_score: int`, `rationale: str`) is non-negotiable.

**Why Claude for Financial Analysis**:
- Long context window (200K tokens) — can process full company profiles + market data
- Strong instruction-following for structured output generation
- Better calibrated confidence than GPT-4 in studies on hallucination rates
- Supports chain-of-thought reasoning natively (system prompt explicitly uses this)

**Temperature = 0**: The system sets `temperature=0` for analysis tasks — this forces deterministic, reproducible outputs. Correct for financial analysis where consistency matters.

### 3.2 Perplexity AI (Sonar Pro) — Real-Time Web Search

**Model Used**: `sonar-pro` accessed via OpenAI-compatible API at `https://api.perplexity.ai`

**Key Innovation**: Perplexity combines LLM reasoning with real-time web retrieval (RAG — Retrieval Augmented Generation). This is crucial for:
- Finding companies' **recent acquisitions** (live data, not training cutoff bound)
- Identifying **current M&A market activity**
- Discovering **PE firms' current portfolio composition**

**RAG Architecture**:
- Query → Web search → Retrieved documents → LLM synthesis → Structured response
- Reduces hallucination by grounding responses in current web sources
- Perplexity cites sources — important for auditability in financial systems

**System's use**: Perplexity handles Stage 1 (discovery) — finding the pool of 12 potential acquirers with real-time market data. This is architecturally correct: use retrieval-augmented search for factual discovery, then use reasoning-specialized LLMs (Claude) for scoring/analysis.

### 3.3 The `instructor` Library

**Purpose**: Structured output enforcement for LLMs  
**Mechanism**:
1. Converts Pydantic models to JSON Schema
2. Injects schema into LLM prompt
3. Validates response against schema
4. Retries with error feedback on validation failure (up to N retries)

**Academic framing**: This is a form of **constrained decoding** — steering LLM outputs to conform to formal type specifications. Relevant literature: Peng et al. (2023) *"REFPYDST: 50 Ways to Show Your Tokens"*; also tool use literature (Schick et al., 2023 — Toolformer).

### 3.4 LLM Architectures (For Literature Review)

**Transformer Architecture (Vaswani et al., 2017 — "Attention Is All You Need")**:
- Self-attention mechanism: Attention(Q,K,V) = softmax(QK^T / sqrt(d_k)) · V
- Enables parallelized training on massive corpora
- Foundation for all modern LLMs

**GPT Family (OpenAI)**:
- GPT-4 Turbo: 128K context, strong at instruction following and code generation
- GPT-4o: Multimodal, faster inference — relevant for processing financial PDFs/charts
- Fine-tuning available via OpenAI API — could be fine-tuned on M&A deal databases

**Claude Family (Anthropic)**:
- Claude 3 Opus: Most capable, best reasoning
- Claude 3.5 Sonnet / Claude Sonnet 4: Balance of speed and capability — used in this system
- Constitutional AI training approach

**LLaMA / Open Source Models**:
- Meta LLaMA 3 (8B, 70B, 405B): Open weights — can be deployed on-premise (important for confidential M&A data)
- Mistral 7B, Mixtral 8x7B (MoE): Efficient smaller models
- FinGPT: Open-source financial-specific LLM fine-tuned on financial news and SEC filings

**BERT-Based Models for Finance**:
- **FinBERT**: Fine-tuned BERT for financial sentiment analysis — useful for analyzing M&A news sentiment
- **SEC-BERT**: Trained on SEC filings (10-K, 8-K, proxy statements)
- **BloombergGPT** (Bloomberg, 2023): 50B parameter model trained on financial corpus — landmark paper for finance NLP

### 3.5 RAG (Retrieval Augmented Generation) in Finance

**Components**:
1. **Document Store**: SEC filings, earnings transcripts, news articles, deal databases
2. **Embedding Model**: Convert documents to vectors (e.g., `text-embedding-3-large` from OpenAI)
3. **Vector Database**: Pinecone, Weaviate, ChromaDB — stores and retrieves similar documents
4. **LLM**: Synthesizes retrieved context into structured analysis

**Relevance to the System**: Perplexity's `sonar-pro` is effectively a managed RAG system. The paper should position this as a **two-stage pipeline**: RAG-based discovery → reasoning-based scoring.

---

## 4. SYSTEM ARCHITECTURE

### 4.1 Pipeline Overview

```
User Input (Company Profile + EBITDA + Financials)
         ↓
    FastAPI Backend
         ↓
  [Stage 1] Perplexity Sonar Pro
  → Real-time web search
  → Returns: 12 candidate acquirers (name, type, industry, recent deals)
         ↓
  [Stage 2] Claude Sonnet 4
  → Strategic scoring (5 factors × weighted average)
  → Returns: fit_score (int), rationale (str), category
         ↓
  [Stage 3] Claude Sonnet 4 (Narrative Generation)
  → Executive summary, value creation, risk mitigation
         ↓
  Next.js Frontend (Results Display)
```

### 4.2 FastAPI (Backend Framework)

**Key features relevant to the paper**:
- **Pydantic integration**: Runtime type validation — ensures `ebitda` is always `float`, prevents type errors in financial calculations
- **OpenAPI/Swagger**: Auto-generated API documentation
- **Async support**: `async def` endpoints — enables concurrent Perplexity + Claude calls
- **CORS middleware**: Configured for frontend-backend separation (Docker setup)

### 4.3 Pydantic Models (Data Validation Layer)

The `CompanyProfile` model enforces schema:
```python
ebitda: float | None = None  # Optional — supports pre-revenue startups
revenue_current: float | None = None
valuation: float | None = None
```

**Academic framing**: This implements **contract-first API design** — the schema is the source of truth, not the implementation. Relevant to financial systems where data integrity is a regulatory requirement.

### 4.4 Microservices & Docker

The `docker-compose.yaml` separates:
- **Backend service** (FastAPI/Python): ML inference and LLM orchestration
- **Frontend service** (Next.js): User interface
- **Potential**: Redis caching layer for repeated company profile queries

**Relevance to paper**: Containerization enables reproducible research — any institution can deploy the system with identical results. Docker images are the new "reproducible experiment."

---

## 5. APIS & DATA INFRASTRUCTURE

### 5.1 APIs Integrated in the System

| API | Provider | Role | Authentication |
|---|---|---|---|
| **Perplexity API** | Perplexity AI | Real-time company/deal discovery | `PERPLEXITY_API_KEY` |
| **Anthropic API** | Anthropic | Strategic analysis + narratives | `ANTHROPIC_API_KEY` |
| **OpenAI-compatible interface** | Used to call Perplexity | Standard REST + JSON | Bearer token |

### 5.2 Other Financial APIs (Literature & Production Context)

**Market Data**:
- **Bloomberg API (BLPAPI)**: Gold standard for institutional financial data — real-time prices, fundamentals, deal data. Requires Bloomberg Terminal subscription (~$25,000/year)
- **Refinitiv (LSEG) Eikon/Elektron**: Competitor to Bloomberg; includes SDC Platinum (M&A deal database)
- **FactSet API**: Institutional-grade fundamentals, estimates, ownership data
- **S&P Capital IQ API**: M&A transactions, company financials, private company data

**Alternative / Lower-Cost APIs**:
- **Alpha Vantage**: Free tier for stock data and fundamental financial data
- **Polygon.io**: Real-time and historical market data
- **SEC EDGAR API** (free): All U.S. public company filings (10-K, 10-Q, 8-K, 13F, S-4 merger filings)
- **WRDS (Wharton Research Data Services)**: Academic access to Compustat (fundamentals), CRSP (stock returns), SDC Platinum (M&A), BankScope — **most valuable academic resource**

**Deal / M&A Databases**:
- **SDC Platinum** (via Refinitiv): Industry standard for M&A transaction data — deal value, structure, advisors, target/acquirer characteristics
- **Dealogic**: Investment banking league tables and deal data
- **PitchBook** / **Crunchbase**: Private company M&A, VC rounds, PE deals

### 5.3 Dataset Construction for ML Models

**Training label creation**:
- **Positive samples**: Companies that were acquired within N years (from SDC Platinum / Refinitiv)
- **Negative samples**: Companies NOT acquired — typically 10–50x data balancing needed
- **Feature engineering from financial statements**:
  - Computed ratios from Compustat annual/quarterly data
  - Change in ratios (ΔRevenue, ΔROA) — momentum features
  - Industry-relative metrics (percentile within SIC code)

**Time-series considerations**:
- Use rolling window training (walk-forward validation) — avoid look-ahead bias
- Financial features are as of filing date, not announcement date
- Typical prediction horizon: 1–3 years forward

---

## 6. INVESTMENT BANKING FRAMEWORKS

### 6.1 M&A Valuation Methods

**Precedent Transactions Analysis**:
- Search comparable closed deals using SDC / Capital IQ
- Apply median EV/EBITDA multiple to target → implied enterprise value
- Control premium: typically 20–40% over unaffected stock price
- The EBITDA input directly feeds this methodology

**Comparable Company Analysis (Trading Comps)**:
- Select public peers by SIC code, size, geography
- Compute EV/EBITDA, P/E, EV/Revenue multiples
- Apply to target's metrics → trading range

**Discounted Cash Flow (DCF)**:
- Project free cash flows 5–10 years
- Terminal value: Gordon Growth Model or EV/EBITDA exit multiple
- Discount rate: WACC (Weighted Average Cost of Capital)
- WACC = (E / (E+D)) × r_e + (D / (E+D)) × r_d × (1 − t)

**Leveraged Buyout (LBO) Analysis**:
- Model acquisition funded primarily by debt
- Entry: EV at acquisition price
- Exit: Sale at EV/EBITDA multiple in 5 years
- Returns metric: IRR (Internal Rate of Return), MOIC (Multiple on Invested Capital)
- IRR target: PE firms typically target >20% IRR, >2.5x MOIC

### 6.2 System's Scoring Model (Claude's 5-Factor Framework)

| Factor | Weight | What It Measures |
|---|---|---|
| Strategic Alignment | 25% | Industry overlap, tech stack, business model fit |
| Financial Capacity | 20% | Revenue, deal capacity, available capital |
| Acquisition History | 20% | M&A frequency, similar deal experience |
| Market Synergies | 20% | Customer overlap, geo expansion, product fit |
| Integration Feasibility | 15% | Cultural fit, complexity, regulatory concerns |

**Academic connection**: This mirrors **criteria weighting models** in MCDM (Multi-Criteria Decision Making) literature. Relevant frameworks: AHP (Analytic Hierarchy Process — Saaty, 1980), TOPSIS, VIKOR. The paper can formally position Claude's scoring as a **LLM-augmented MCDM system**.

### 6.3 Synergy Analysis

**Revenue Synergies** (harder to achieve):
- Cross-selling products to combined customer base
- New market access
- Pricing power improvement

**Cost Synergies** (more reliable):
- Headcount reduction (typically 10–20% of combined workforce)
- Facility consolidation
- Technology/system deduplication
- Procurement leverage

**Financial Synergies**:
- Lower cost of capital (larger combined entity)
- Tax benefits (NOL carryforward utilization, interest deduction)
- Improved working capital management

**Synergy Realization Timeline**: Research shows 50% of synergies realized in Year 1, 80% by Year 2, 100% by Year 3 (McKinsey M&A research)

---

## 7. ACADEMIC LITERATURE (Key Papers to Cite)

### Foundational M&A Prediction Literature
- **Palepu (1986)** — *"Predicting Takeover Targets"* — Journal of Accounting & Economics. Logit model with financial ratios. Primary baseline.
- **Powell (1997)** — *"Modelling Takeover Likelihood"* — Journal of Business Finance & Accounting
- **Tsagkanos et al. (2013)** — Bankruptcy and M&A prediction in banking using financial distress factors
- **Brar et al. (2009)** — *"Corporate Acquisitions and the Halo Effect"* — financial ratio-based prediction

### Machine Learning in Finance
- **Heaton, Polson & Witte (2017)** — *"Deep Learning for Finance"* — Applied Stochastic Models
- **Fischer & Krauss (2018)** — *"Deep Learning with Long Short-Term Memory Networks for Financial Market Predictions"* — European Journal of Operational Research
- **Altman (1968)** — Z-Score bankruptcy model (precursor to ML for financial classification)

### LLMs in Finance
- **Wu et al. (2023)** — *"BloombergGPT: A Large Language Model for Finance"* — landmark paper
- **Yang et al. (2023)** — *"FinGPT: Open-Source Financial Large Language Models"*
- **Lopez-Lira & Tang (2023)** — *"Can ChatGPT Forecast Stock Price Movements?"* — SSRN

### AI in M&A
- **Strebulaev & Zhao (2023)** — Venture capital deal prediction using ML
- **Baixauli-Soler et al. (2022)** — AI-based acquisition target identification in banking

---

## 8. RESEARCH GAPS THIS PAPER ADDRESSES

Based on the system and the literature, position contributions as:

1. **Multi-stage AI pipeline**: Combining RAG-based real-time discovery (Perplexity) with structured LLM reasoning (Claude) — no prior work uses this specific pipeline for M&A
2. **LLM-as-analyst**: Using LLM for subjective strategic scoring (fit_score) rather than purely quantitative ML — addresses the "soft factor" gap in traditional models
3. **Private company M&A**: Most ML papers use public company financial data; the system's free-text business description enables private company analysis
4. **Real-time data integration**: Traditional models use annual financial statements; Perplexity integration enables current market intelligence
5. **Explainability**: Generated narratives provide natural language rationale — addresses the black-box criticism of ensemble models in regulated finance

---

## 9. EXPERIMENTAL DESIGN RECOMMENDATIONS

### For the ML Comparison Section
1. **Dataset**: Use WRDS Compustat + SDC Platinum (academic access via SNHU library)
2. **Features**: 20–30 financial ratios + sector indicators + size variables
3. **Labels**: Binary — acquired within 2 years (1) or not (0)
4. **Split**: Temporal split — train on 2000–2018, validate on 2019–2021, test on 2022–2024
5. **Baseline**: Logistic Regression → Random Forest → XGBoost → LLM-augmented scoring
6. **Metrics**: AUC-ROC as primary, Precision@K as business metric (top-K target list quality)

### For the LLM Evaluation Section
- **Human expert baseline**: Have investment bankers score a sample of acquirer-target pairs; compare to Claude scores
- **Consistency test**: Same inputs, different runs → measure output variance (temperature=0 should minimize)
- **Hallucination detection**: Verify Claude-stated facts (recent acquisitions, deal sizes) against SDC Platinum ground truth

---

## 10. TECHNOLOGY STACK SUMMARY

| Layer | Technology | Purpose |
|---|---|---|
| **Discovery LLM** | Perplexity Sonar Pro | Real-time RAG-based acquirer search |
| **Analysis LLM** | Claude Sonnet 4 (Anthropic) | Strategic scoring + narrative generation |
| **Structured Output** | `instructor` + Pydantic | Schema-enforced LLM outputs |
| **Backend API** | FastAPI (Python) | REST API serving ML/LLM pipeline |
| **Frontend** | Next.js + Tailwind CSS | User interface |
| **Containerization** | Docker + docker-compose | Reproducible deployment |
| **Data Validation** | Pydantic v2 | Type-safe financial data models |

---

## 11. KEY TERMINOLOGY GLOSSARY

| Term | Definition |
|---|---|
| **EBITDA** | Earnings Before Interest, Taxes, Depreciation & Amortization — operating profitability proxy |
| **EV** | Enterprise Value = Market Cap + Net Debt — total acquisition price |
| **LBO** | Leveraged Buyout — PE acquisition using significant debt |
| **NIM** | Net Interest Margin — core bank profitability measure |
| **CET1** | Common Equity Tier 1 — strictest Basel III capital measure |
| **QoE** | Quality of Earnings — DD process validating EBITDA adjustments |
| **HHI** | Herfindahl-Hirschman Index — market concentration for antitrust |
| **MCDM** | Multi-Criteria Decision Making — framework for Claude's scoring model |
| **RAG** | Retrieval Augmented Generation — Perplexity's architecture |
| **IRR** | Internal Rate of Return — PE firm's return metric |
| **MOIC** | Multiple on Invested Capital — PE exit return metric |
| **SIFI** | Systemically Important Financial Institution — regulatory designation |
| **WRDS** | Wharton Research Data Services — academic financial database |
| **SDC Platinum** | Thomson Reuters M&A deal database — gold standard for deal data |
| **AUC-ROC** | Area Under the Receiver Operating Characteristic Curve — primary ML evaluation metric |
| **SHAP** | SHapley Additive exPlanations — ML model explainability method |
| **NTM** | Next Twelve Months (forward-looking financial estimates) |
| **LTM** | Last Twelve Months (trailing financial figures) |
| **NPL** | Non-Performing Loan — loan past due >90 days |
| **OCC** | Office of the Comptroller of the Currency — U.S. bank regulator |
| **CRA** | Community Reinvestment Act — bank community lending requirements |
| **WACC** | Weighted Average Cost of Capital — discount rate used in DCF |
| **DCF** | Discounted Cash Flow — intrinsic valuation method |
| **LOI** | Letter of Intent — non-binding preliminary acquisition agreement |
| **MoE** | Mixture of Experts — LLM architecture (used in Mixtral) |
| **RLHF** | Reinforcement Learning from Human Feedback — LLM training technique |
