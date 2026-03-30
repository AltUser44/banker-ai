"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Loader2, Building2, TrendingUp, Sparkles } from "lucide-react"
import { toast } from "sonner"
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
  acquirer_type: "Strategic" | "Private Equity" | "Financial Buyer"
  industry_focus: string
  recent_acquisitions: string[]
}

interface SearchResponse {
  search_results: SearchResult[]
}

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
];

export default function CompanyInputForm() {
  const [profile, setProfile] = useState<CompanyProfile>({
    company_name: "",
    industry: "",
    business_description: "",
    revenue_current: undefined,
    revenue_ttm: undefined,
    ebitda: undefined,
    headcount: undefined,
    funding_stage: "",
    valuation: undefined,
    headquarters: "",
  })
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState<SearchResult[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setResults(null)
    try {
      const response = await fetch(`${BANKER_AI_API_URL}/discover-acquirers`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profile),
      })
      if (!response.ok) throw new Error("Submission failed. Please try again later.")
      const data = await response.json()
      setResults(data.search_results)
      localStorage.setItem("acquirerResults", JSON.stringify(data.search_results))
      localStorage.setItem("companyProfile", JSON.stringify(profile))
      toast.success("Submission successful! Results loaded below.")
      router.push("/results")
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
      toast.error(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setLoading(false)
    }
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value)
  }

  const getTypeColor = (type: string) => {
    switch (type) {
      case "Strategic":
        return "bg-blue-100 text-blue-800 border-blue-200"
      case "Private Equity":
        return "bg-green-100 text-green-800 border-green-200"
      case "Financial Buyer":
        return "bg-purple-100 text-purple-800 border-purple-200"
      default:
        return "bg-gray-100 text-gray-800 border-gray-200"
    }
  }

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-blue-50 via-purple-50 to-pink-100 flex items-center justify-center">
      <div className="fixed top-6 left-8 z-30">
        <img src="/OBR_Partners%20logo.png" alt="OBR Partners Logo" className="h-28 w-auto drop-shadow-2xl" />
      </div>
      <div className="w-full max-w-2xl p-4 sm:p-8 relative z-20">
        <Card className="rounded-3xl shadow-2xl border-0 bg-white/95 backdrop-blur-md">
          <CardHeader className="flex flex-col items-center gap-2 pb-2">
            <CardTitle className="text-4xl font-extrabold text-obrNavy uppercase tracking-wide flex items-center gap-2">
              <Sparkles className="h-7 w-7 text-obrGold animate-bounce" />
              Banker AI
            </CardTitle>
            <CardDescription className="text-lg text-obrBlue font-medium text-center">
              AI-powered M&A Intelligence Platform
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="company_name" className="font-semibold text-blue-900">Company Name *</Label>
                  <Input
                    id="company_name"
                    className="rounded-xl shadow-sm focus:ring-2 focus:ring-purple-300"
                    value={profile.company_name}
                    onChange={e => setProfile({ ...profile, company_name: e.target.value })}
                    placeholder="e.g., Grubhub"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="industry" className="font-semibold text-blue-900">Industry *</Label>
                  <Select
                    value={profile.industry}
                    onValueChange={value => setProfile({ ...profile, industry: value })}
                  >
                    <SelectTrigger className="rounded-xl shadow-sm focus:ring-2 focus:ring-purple-300">
                      <SelectValue placeholder="Select industry" />
                    </SelectTrigger>
                    <SelectContent>
                      {INDUSTRY_OPTIONS.map(option => (
                        <SelectItem key={option} value={option}>{option}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="business_description" className="font-semibold text-blue-900">Business Description *</Label>
                <Textarea
                  id="business_description"
                  className="rounded-xl shadow-sm focus:ring-2 focus:ring-purple-300"
                  value={profile.business_description}
                  onChange={e => setProfile({ ...profile, business_description: e.target.value })}
                  placeholder="Describe your business model and key services..."
                  rows={3}
                  required
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="revenue_current" className="font-semibold text-blue-900">Current Revenue ($)</Label>
                  <Input
                    id="revenue_current"
                    className="rounded-xl shadow-sm focus:ring-2 focus:ring-purple-300"
                    type="number"
                    value={profile.revenue_current || ""}
                    onChange={e => setProfile({ ...profile, revenue_current: e.target.value ? Number(e.target.value) : undefined })}
                    placeholder="2000000000"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="revenue_ttm" className="font-semibold text-blue-900">TTM Revenue ($)</Label>
                  <Input
                    id="revenue_ttm"
                    className="rounded-xl shadow-sm focus:ring-2 focus:ring-purple-300"
                    type="number"
                    value={profile.revenue_ttm || ""}
                    onChange={e => setProfile({ ...profile, revenue_ttm: e.target.value ? Number(e.target.value) : undefined })}
                    placeholder="2100000000"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="ebitda" className="font-semibold text-blue-900">EBITDA ($)</Label>
                  <Input
                    id="ebitda"
                    className="rounded-xl shadow-sm focus:ring-2 focus:ring-purple-300"
                    type="number"
                    value={profile.ebitda || ""}
                    onChange={e => setProfile({ ...profile, ebitda: e.target.value ? Number(e.target.value) : undefined })}
                    placeholder="150000000"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="headcount" className="font-semibold text-blue-900">Employee Count</Label>
                  <Input
                    id="headcount"
                    className="rounded-xl shadow-sm focus:ring-2 focus:ring-purple-300"
                    type="number"
                    value={profile.headcount || ""}
                    onChange={e => setProfile({ ...profile, headcount: e.target.value ? Number(e.target.value) : undefined })}
                    placeholder="2800"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="funding_stage" className="font-semibold text-blue-900">Funding Stage</Label>
                  <Select
                    value={profile.funding_stage}
                    onValueChange={value => setProfile({ ...profile, funding_stage: value })}
                  >
                    <SelectTrigger className="rounded-xl shadow-sm focus:ring-2 focus:ring-purple-300">
                      <SelectValue placeholder="Select stage" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Pre-Seed">Pre-Seed</SelectItem>
                      <SelectItem value="Seed">Seed</SelectItem>
                      <SelectItem value="Series A">Series A</SelectItem>
                      <SelectItem value="Series B">Series B</SelectItem>
                      <SelectItem value="Series C">Series C</SelectItem>
                      <SelectItem value="Series D+">Series D+</SelectItem>
                      <SelectItem value="Public">Public</SelectItem>
                      <SelectItem value="Private">Private</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="valuation" className="font-semibold text-blue-900">Valuation ($)</Label>
                  <Input
                    id="valuation"
                    className="rounded-xl shadow-sm focus:ring-2 focus:ring-purple-300"
                    type="number"
                    value={profile.valuation || ""}
                    onChange={e => setProfile({ ...profile, valuation: e.target.value ? Number(e.target.value) : undefined })}
                    placeholder="8500000000"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="headquarters" className="font-semibold text-blue-900">Headquarters</Label>
                <Input
                  id="headquarters"
                  className="rounded-xl shadow-sm focus:ring-2 focus:ring-purple-300"
                  value={profile.headquarters}
                  onChange={e => setProfile({ ...profile, headquarters: e.target.value })}
                  placeholder="e.g., Chicago, IL"
                />
              </div>
              <Button
                variant="outline"
                type="button"
                className="w-full mt-2 rounded-xl border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100 hover:scale-105 transition-transform font-semibold shadow"
                onClick={() => {
                  setProfile({
                    company_name: "Grubhub",
                    industry: "Food Delivery & Logistics",
                    business_description:
                      "Online food delivery platform connecting restaurants with customers through mobile app and web platform",
                    revenue_current: 2000000000,
                    revenue_ttm: 2100000000,
                    ebitda: 150000000,
                    headcount: 2800,
                    funding_stage: "Public",
                    valuation: 8500000000,
                    headquarters: "Chicago, IL",
                  })
                }}
              >
                <Sparkles className="inline-block mr-2 text-purple-400 animate-pulse" />
                Load Sample Company (Grubhub)
              </Button>
              <Button
                type="submit"
                className="w-full py-3 rounded-full bg-obrNavy text-white text-lg font-bold shadow-lg hover:bg-obrGold hover:text-obrNavy hover:scale-105 transition-transform flex items-center justify-center gap-2 mt-4"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-5 w-5 text-obrGold animate-pulse" />
                    Submit Company Profile
                  </>
                )}
              </Button>
            </form>
            {results && (
              <div className="mt-10">
                <h2 className="text-2xl font-bold text-blue-900 mb-4">Potential Acquirers</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {results.map((acquirer, idx) => (
                    <div key={idx} className="rounded-2xl bg-white/80 shadow-lg p-6 border border-blue-100 flex flex-col gap-2">
                      <div className="flex items-center gap-2">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getTypeColor(acquirer.acquirer_type)}`}>{acquirer.acquirer_type}</span>
                        <span className="text-lg font-semibold text-blue-800">{acquirer.acquirer_name}</span>
                      </div>
                      <div className="text-blue-600 text-sm">Industry Focus: {acquirer.industry_focus}</div>
                      {acquirer.recent_acquisitions && acquirer.recent_acquisitions.length > 0 && (
                        <div className="text-gray-700 text-sm mt-1">
                          <span className="font-medium">Recent Acquisitions:</span> {acquirer.recent_acquisitions.join(", ")}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
            {error && (
              <div className="mt-6 text-red-600 font-semibold">{error}</div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
