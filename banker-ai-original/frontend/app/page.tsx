// ORIGINAL VERSION - Basic form page before UI component library and advanced styling were added.
// The enhanced version uses shadcn/ui components, animations, gradients, and toast notifications.
"use client"

import type React from "react"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { BANKER_AI_API_URL } from "@/config"

// Basic company profile type - no unused interfaces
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

// Simple flat list of industry options - no filtering or sorting
const INDUSTRY_OPTIONS = [
  "Food Delivery & Logistics",
  "E-commerce & Logistics",
  "Healthcare & Biotech",
  "Financial Services",
  "Technology & Software",
  "Retail",
  "Manufacturing",
  "Energy & Utilities",
  "Telecommunications",
  "Media & Entertainment",
  "Education",
  "Real Estate",
  "Transportation",
  "Hospitality & Travel",
  "Consumer Goods",
  "Automotive",
  "Aerospace & Defense",
  "Agriculture",
  "Pharmaceuticals",
  "Other"
]

export default function CompanyInputForm() {
  // Minimal state - no results stored here, navigation handles display
  const [profile, setProfile] = useState<CompanyProfile>({
    company_name: "",
    industry: "",
    business_description: "",
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  // Basic form submission - no toast notifications, no advanced error handling
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      const response = await fetch(`${BANKER_AI_API_URL}/discover-acquirers`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profile),
      })
      if (!response.ok) throw new Error("Submission failed. Please try again later.")
      const data = await response.json()
      // Store results for the results page
      localStorage.setItem("acquirerResults", JSON.stringify(data.search_results))
      localStorage.setItem("companyProfile", JSON.stringify(profile))
      router.push("/results")
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setLoading(false)
    }
  }

  // Basic layout - plain divs, minimal inline styles, no gradient backgrounds or animations
  return (
    <div style={{ padding: "24px", maxWidth: "600px", margin: "0 auto" }}>
      <h1 style={{ fontSize: "24px", fontWeight: "bold", marginBottom: "4px" }}>Banker AI</h1>
      <p style={{ color: "#555", marginBottom: "20px" }}>AI-powered M&A Intelligence Platform</p>

      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: "12px" }}>
          <label htmlFor="company_name">Company Name *</label><br />
          <input
            id="company_name"
            type="text"
            value={profile.company_name}
            onChange={e => setProfile({ ...profile, company_name: e.target.value })}
            placeholder="e.g., Grubhub"
            required
            style={{ width: "100%", padding: "6px", marginTop: "4px", border: "1px solid #ccc", boxSizing: "border-box" }}
          />
        </div>

        <div style={{ marginBottom: "12px" }}>
          <label htmlFor="industry">Industry *</label><br />
          {/* Plain <select> instead of shadcn Select component */}
          <select
            id="industry"
            value={profile.industry}
            onChange={e => setProfile({ ...profile, industry: e.target.value })}
            required
            style={{ width: "100%", padding: "6px", marginTop: "4px", border: "1px solid #ccc", boxSizing: "border-box" }}
          >
            <option value="">Select industry</option>
            {INDUSTRY_OPTIONS.map(option => (
              <option key={option} value={option}>{option}</option>
            ))}
          </select>
        </div>

        <div style={{ marginBottom: "12px" }}>
          <label htmlFor="business_description">Business Description *</label><br />
          <textarea
            id="business_description"
            value={profile.business_description}
            onChange={e => setProfile({ ...profile, business_description: e.target.value })}
            placeholder="Describe your business model and key services..."
            rows={3}
            required
            style={{ width: "100%", padding: "6px", marginTop: "4px", border: "1px solid #ccc", boxSizing: "border-box" }}
          />
        </div>

        <div style={{ marginBottom: "12px" }}>
          <label htmlFor="revenue_current">Current Revenue ($)</label><br />
          <input
            id="revenue_current"
            type="number"
            value={profile.revenue_current || ""}
            onChange={e => setProfile({ ...profile, revenue_current: e.target.value ? Number(e.target.value) : undefined })}
            placeholder="2000000000"
            style={{ width: "100%", padding: "6px", marginTop: "4px", border: "1px solid #ccc", boxSizing: "border-box" }}
          />
        </div>

        <div style={{ marginBottom: "12px" }}>
          <label htmlFor="revenue_ttm">TTM Revenue ($)</label><br />
          <input
            id="revenue_ttm"
            type="number"
            value={profile.revenue_ttm || ""}
            onChange={e => setProfile({ ...profile, revenue_ttm: e.target.value ? Number(e.target.value) : undefined })}
            placeholder="2100000000"
            style={{ width: "100%", padding: "6px", marginTop: "4px", border: "1px solid #ccc", boxSizing: "border-box" }}
          />
        </div>

        <div style={{ marginBottom: "12px" }}>
          <label htmlFor="ebitda">EBITDA ($)</label><br />
          <input
            id="ebitda"
            type="number"
            value={profile.ebitda || ""}
            onChange={e => setProfile({ ...profile, ebitda: e.target.value ? Number(e.target.value) : undefined })}
            placeholder="150000000"
            style={{ width: "100%", padding: "6px", marginTop: "4px", border: "1px solid #ccc", boxSizing: "border-box" }}
          />
        </div>

        <div style={{ marginBottom: "12px" }}>
          <label htmlFor="headcount">Employee Count</label><br />
          <input
            id="headcount"
            type="number"
            value={profile.headcount || ""}
            onChange={e => setProfile({ ...profile, headcount: e.target.value ? Number(e.target.value) : undefined })}
            placeholder="2800"
            style={{ width: "100%", padding: "6px", marginTop: "4px", border: "1px solid #ccc", boxSizing: "border-box" }}
          />
        </div>

        <div style={{ marginBottom: "12px" }}>
          <label htmlFor="funding_stage">Funding Stage</label><br />
          {/* Plain <select> instead of shadcn Select */}
          <select
            id="funding_stage"
            value={profile.funding_stage || ""}
            onChange={e => setProfile({ ...profile, funding_stage: e.target.value })}
            style={{ width: "100%", padding: "6px", marginTop: "4px", border: "1px solid #ccc", boxSizing: "border-box" }}
          >
            <option value="">Select stage</option>
            <option value="Pre-Seed">Pre-Seed</option>
            <option value="Seed">Seed</option>
            <option value="Series A">Series A</option>
            <option value="Series B">Series B</option>
            <option value="Series C">Series C</option>
            <option value="Series D+">Series D+</option>
            <option value="Public">Public</option>
            <option value="Private">Private</option>
          </select>
        </div>

        <div style={{ marginBottom: "12px" }}>
          <label htmlFor="valuation">Valuation ($)</label><br />
          <input
            id="valuation"
            type="number"
            value={profile.valuation || ""}
            onChange={e => setProfile({ ...profile, valuation: e.target.value ? Number(e.target.value) : undefined })}
            placeholder="8500000000"
            style={{ width: "100%", padding: "6px", marginTop: "4px", border: "1px solid #ccc", boxSizing: "border-box" }}
          />
        </div>

        <div style={{ marginBottom: "16px" }}>
          <label htmlFor="headquarters">Headquarters</label><br />
          <input
            id="headquarters"
            type="text"
            value={profile.headquarters || ""}
            onChange={e => setProfile({ ...profile, headquarters: e.target.value })}
            placeholder="e.g., Chicago, IL"
            style={{ width: "100%", padding: "6px", marginTop: "4px", border: "1px solid #ccc", boxSizing: "border-box" }}
          />
        </div>

        {error && (
          <div style={{ color: "red", marginBottom: "10px" }}>{error}</div>
        )}

        {/* Plain button - no animations, no icon, no hover scaling */}
        <button
          type="submit"
          disabled={loading}
          style={{
            padding: "10px 20px",
            background: "#1a2340",
            color: "white",
            border: "none",
            cursor: loading ? "not-allowed" : "pointer",
            opacity: loading ? 0.7 : 1,
          }}
        >
          {loading ? "Processing..." : "Submit Company Profile"}
        </button>
      </form>
    </div>
  )
}
