// ORIGINAL VERSION - Basic results page before advanced UI components, modals, and animations.
// The enhanced version uses Dialog modals, animated cards, Badge components, complex toggle state maps,
// and duplicate narrative/rationale handlers. This version uses simple inline display and a single
// straightforward narrative generation function.
"use client"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { BANKER_AI_API_URL } from "@/config"

interface CompanyProfile {
  company_name: string
  industry: string
  business_description: string
  revenue_current?: number
  revenue_ttm?: number
  ebitda?: number
  headcount?: number
  funding_stage?: string
  valuation?: number
  headquarters?: string
}

interface SearchResult {
  acquirer_name: string
  acquirer_type: string
  industry_focus: string
  recent_acquisitions: string[]
  rationale?: string
  fit_score?: number
}

export default function ResultsPage() {
  const [results, setResults] = useState<SearchResult[]>([])
  const [profile, setProfile] = useState<CompanyProfile | null>(null)
  // Simple flat map from acquirer name to narrative text - no complex toggle state
  const [narratives, setNarratives] = useState<{ [name: string]: string }>({})
  const [loadingNarrative, setLoadingNarrative] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  useEffect(() => {
    // Load results and profile from localStorage
    const storedResults = localStorage.getItem("acquirerResults")
    const storedProfile = localStorage.getItem("companyProfile")
    if (storedResults) setResults(JSON.parse(storedResults))
    if (storedProfile) setProfile(JSON.parse(storedProfile))
  }, [])

  // Simple single narrative generation handler - no toggle, no modal, no duplicate handlers
  const handleGenerateNarrative = async (acquirer: SearchResult) => {
    setLoadingNarrative(acquirer.acquirer_name)
    setError(null)
    try {
      const analyzedAcquirer = {
        name: acquirer.acquirer_name,
        category: acquirer.acquirer_type,
        fit_score: acquirer.fit_score ?? 100,
        rationale: acquirer.rationale || "Top fit based on AI search results."
      }
      const response = await fetch(`${BANKER_AI_API_URL}/narrative-generation`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          company_profile: profile,
          analyzed_acquirers: [analyzedAcquirer],
          top_k: 1
        }),
      })
      if (!response.ok) throw new Error("Failed to generate narrative.")
      const data = await response.json()

      // Simple linear search instead of .find() with complex fallback chain
      let narrative = "No narrative returned."
      for (let i = 0; i < data.narratives.length; i++) {
        if (data.narratives[i].acquirer_name === acquirer.acquirer_name) {
          narrative = data.narratives[i].acquirer_specific_rationale
          break
        }
      }
      setNarratives(prev => ({ ...prev, [acquirer.acquirer_name]: narrative }))
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error generating narrative.")
    } finally {
      setLoadingNarrative(null)
    }
  }

  if (!results.length) {
    return <div style={{ padding: "20px" }}>No results found. Please submit a company profile first.</div>
  }

  // Basic list layout - no grid, no animation, no gradient background
  return (
    <div style={{ padding: "24px", maxWidth: "800px", margin: "0 auto" }}>
      <h1 style={{ fontSize: "24px", fontWeight: "bold", marginBottom: "12px" }}>Potential Acquirers</h1>
      <button
        onClick={() => router.push("/")}
        style={{ marginBottom: "16px", padding: "6px 14px", border: "1px solid #ccc", background: "white", cursor: "pointer" }}
      >
        Back to Form
      </button>

      {error && <div style={{ color: "red", marginBottom: "10px" }}>{error}</div>}

      {/* Simple sequential list - no CSS grid, no staggered animation delays */}
      {results.map((acquirer, idx) => (
        <div
          key={idx}
          style={{ border: "1px solid #ccc", padding: "16px", marginBottom: "12px", background: "white" }}
        >
          <div style={{ marginBottom: "6px" }}>
            <strong>{acquirer.acquirer_name}</strong>
            <span style={{ marginLeft: "8px", fontSize: "13px", color: "#555" }}>({acquirer.acquirer_type})</span>
            {typeof acquirer.fit_score === "number" && (
              <span style={{ marginLeft: "8px", fontSize: "13px" }}>| Fit Score: {acquirer.fit_score}</span>
            )}
          </div>
          <div style={{ fontSize: "14px", marginBottom: "4px" }}>
            Industry Focus: {acquirer.industry_focus}
          </div>
          {acquirer.recent_acquisitions && acquirer.recent_acquisitions.length > 0 && (
            <div style={{ fontSize: "14px", marginBottom: "4px" }}>
              Recent Acquisitions: {acquirer.recent_acquisitions.join(", ")}
            </div>
          )}
          {acquirer.rationale && (
            <div style={{ fontSize: "14px", marginBottom: "8px", color: "#444" }}>
              Rationale: {acquirer.rationale}
            </div>
          )}

          {/* Single button for narrative - no separate rationale toggle */}
          <button
            onClick={() => handleGenerateNarrative(acquirer)}
            disabled={loadingNarrative === acquirer.acquirer_name}
            style={{
              padding: "6px 14px",
              border: "1px solid #ccc",
              background: "white",
              cursor: loadingNarrative === acquirer.acquirer_name ? "not-allowed" : "pointer",
            }}
          >
            {loadingNarrative === acquirer.acquirer_name ? "Generating..." : "Generate Narrative"}
          </button>

          {/* Inline narrative display - no modal, no animation */}
          {narratives[acquirer.acquirer_name] && (
            <div style={{ marginTop: "8px", padding: "10px", background: "#f5f5f5", border: "1px solid #ddd", fontSize: "14px" }}>
              <strong>Narrative:</strong> {narratives[acquirer.acquirer_name]}
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
