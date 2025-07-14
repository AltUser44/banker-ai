"use client"
import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { toast } from "sonner"
import { Loader2 } from "lucide-react"
import { useRouter } from "next/navigation"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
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

interface Acquirer extends SearchResult {}

interface NarrativeMap {
  [acquirerName: string]: string | null
}

interface ErrorMap {
  [acquirerName: string]: string | null
}

interface SearchResult {
  acquirer_name: string
  acquirer_type: "Strategic" | "Private Equity" | "Financial Buyer"
  industry_focus: string
  recent_acquisitions: string[]
  rationale?: string
  fit_score?: number
}

export default function ResultsPage() {
  const [results, setResults] = useState<Acquirer[]>([])
  const [profile, setProfile] = useState<CompanyProfile | null>(null)
  const [narratives, setNarratives] = useState<NarrativeMap>({})
  const [errors, setErrors] = useState<ErrorMap>({})
  const [loadingNarrative, setLoadingNarrative] = useState<string | null>(null)
  const [loadingRationale, setLoadingRationale] = useState<string | null>(null)
  const [rationaleModal, setRationaleModal] = useState<{ open: boolean, acquirer: Acquirer | null }>({ open: false, acquirer: null })
  const [narrativeModal, setNarrativeModal] = useState<{ open: boolean, acquirer: Acquirer | null }>({ open: false, acquirer: null })
  const [openRationale, setOpenRationale] = useState<{ [name: string]: boolean }>({})
  const [openNarrative, setOpenNarrative] = useState<{ [name: string]: boolean }>({})
  const router = useRouter()

  useEffect(() => {
    // Get results and profile from localStorage
    const storedResults = localStorage.getItem("acquirerResults")
    const storedProfile = localStorage.getItem("companyProfile")
    if (storedResults) setResults(JSON.parse(storedResults))
    if (storedProfile) setProfile(JSON.parse(storedProfile))
  }, [])

  const handleGenerateNarrative = async (acquirer: Acquirer) => {
    setLoadingNarrative(acquirer.acquirer_name)
    setErrors(prev => ({ ...prev, [acquirer.acquirer_name]: null }))
    try {
      // Use actual fit_score and rationale if available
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
      // Find the narrative for this acquirer by name
      const narrativeObj = data.narratives?.find(
        (n: any) => n.acquirer_name === acquirer.acquirer_name
      )
      const narrative = narrativeObj?.acquirer_specific_rationale || "No narrative returned."
      setNarratives(prev => ({ ...prev, [acquirer.acquirer_name]: narrative }))
      // Save all narratives to localStorage
      const allNarratives = JSON.parse(localStorage.getItem("narratives") || "{}")
      allNarratives[acquirer.acquirer_name] = narrative
      localStorage.setItem("narratives", JSON.stringify(allNarratives))
      toast.success("Narrative generated!")
      setOpenNarrative(prev => ({ ...prev, [acquirer.acquirer_name]: true }))
    } catch (err) {
      setNarratives(prev => ({ ...prev, [acquirer.acquirer_name]: null }))
      setErrors(prev => ({ ...prev, [acquirer.acquirer_name]: "Error generating narrative." }))
      toast.error("Error generating narrative.")
    } finally {
      setLoadingNarrative(null)
    }
  }

  const handleGenerateRationale = async (acquirer: Acquirer) => {
    if (!profile) return;
    setLoadingRationale(acquirer.acquirer_name);
    setErrors(prev => ({ ...prev, [acquirer.acquirer_name]: null }));
    try {
      const response = await fetch(`${BANKER_AI_API_URL}/rationale-generation`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          company_profile: profile,
          acquirer: acquirer
        }),
      });
      if (!response.ok) throw new Error("Failed to generate rationale.");
      const data = await response.json();
      // Save rationale to localStorage for this acquirer
      const acquirers = JSON.parse(localStorage.getItem("acquirerResults") || "[]");
      const updated = acquirers.map((a: any) =>
        a.acquirer_name === acquirer.acquirer_name ? { ...a, rationale: data.rationale } : a
      );
      localStorage.setItem("acquirerResults", JSON.stringify(updated));
      toast.success("Rationale generated!");
      setOpenRationale(prev => ({ ...prev, [acquirer.acquirer_name]: true }))
      // Update results state to reflect new rationale
      setResults(updated)
    } catch (err) {
      setErrors(prev => ({ ...prev, [acquirer.acquirer_name]: "Error generating rationale." }));
      toast.error("Error generating rationale.");
    } finally {
      setLoadingRationale(null);
    }
  }

  const handleToggleNarrative = async (acquirer: Acquirer) => {
    // If already open, just toggle off
    if (openNarrative[acquirer.acquirer_name]) {
      setOpenNarrative(prev => ({ ...prev, [acquirer.acquirer_name]: false }))
      return
    }
    // If already fetched, just show
    if (narratives[acquirer.acquirer_name]) {
      setOpenNarrative(prev => ({ ...prev, [acquirer.acquirer_name]: true }))
      return
    }
    // Otherwise, fetch/generate
    setLoadingNarrative(acquirer.acquirer_name)
    setErrors(prev => ({ ...prev, [acquirer.acquirer_name]: null }))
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
      const narrativeObj = data.narratives?.find(
        (n: any) => n.acquirer_name === acquirer.acquirer_name
      )
      const narrative = narrativeObj?.acquirer_specific_rationale || "No narrative returned."
      setNarratives(prev => ({ ...prev, [acquirer.acquirer_name]: narrative }))
      const allNarratives = JSON.parse(localStorage.getItem("narratives") || "{}")
      allNarratives[acquirer.acquirer_name] = narrative
      localStorage.setItem("narratives", JSON.stringify(allNarratives))
      toast.success("Narrative generated!")
      setOpenNarrative(prev => ({ ...prev, [acquirer.acquirer_name]: true }))
    } catch (err) {
      setNarratives(prev => ({ ...prev, [acquirer.acquirer_name]: null }))
      setErrors(prev => ({ ...prev, [acquirer.acquirer_name]: "Error generating narrative." }))
      toast.error("Error generating narrative.")
    } finally {
      setLoadingNarrative(null)
    }
  }

  const getTypeColor = (type: string) => {
    switch (type) {
      case "Strategic":
        return "bg-green-100 text-green-800 border-green-200";
      case "Private Equity":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "Non-Obvious Buyer":
        return "bg-orange-100 text-orange-800 border-orange-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  if (!results.length) {
    return <div className="p-8 text-center text-lg text-gray-600">No results found. Please submit a company profile first.</div>
  }

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-blue-50 via-purple-50 to-pink-100 flex flex-col items-center justify-center px-2 py-8">
      <div className="w-full max-w-4xl p-4 sm:p-8">
        <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
          <h1 className="text-3xl font-extrabold text-obrNavy uppercase mb-6">Potential Acquirers</h1>
          <Button variant="outline" onClick={() => router.push("/")}>Back to Form</Button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {results.map((acquirer, idx) => (
            <div
              key={idx}
              className="rounded-2xl bg-white/95 shadow-lg p-6 border border-obrGray flex flex-col gap-2 animate-fadein"
              style={{ animationDelay: `${idx * 60}ms` }}
            >
              <div className="flex items-center gap-2 justify-between">
                <div className="flex items-center gap-2">
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getTypeColor(acquirer.acquirer_type)}`}>{acquirer.acquirer_type}</span>
                  <span className="text-lg font-semibold text-blue-800">{acquirer.acquirer_name}</span>
                </div>
                {typeof acquirer.fit_score === "number" && (
                  <Badge className="bg-green-200 text-green-800">Fit Score: {acquirer.fit_score}</Badge>
                )}
                {typeof acquirer.fit_score !== "number" && (
                  <Badge className="bg-gray-200 text-gray-600">Fit Score: N/A</Badge>
                )}
              </div>
              <div className="text-blue-600 text-sm">Industry Focus: {acquirer.industry_focus}</div>
              {acquirer.recent_acquisitions && acquirer.recent_acquisitions.length > 0 && (
                <div className="text-gray-700 text-sm mt-1">
                  <span className="font-medium">Recent Acquisitions:</span> {acquirer.recent_acquisitions.join(", ")}
                </div>
              )}
              <div className="flex gap-2 mt-2">
                <Button
                  className="w-fit generate-narrative-btn"
                  variant="outline"
                  disabled={loadingRationale === acquirer.acquirer_name}
                  onClick={() => setOpenRationale(prev => ({ ...prev, [acquirer.acquirer_name]: !prev[acquirer.acquirer_name] }))}
                >
                  {loadingRationale === acquirer.acquirer_name ? (
                    <><Loader2 className="inline-block mr-2 h-4 w-4 animate-spin" /> Loading...</>
                  ) : "Rationale"}
                </Button>
                <Button
                  className="w-fit generate-narrative-btn"
                  variant="outline"
                  disabled={loadingNarrative === acquirer.acquirer_name}
                  onClick={() => handleToggleNarrative(acquirer)}
                >
                  {loadingNarrative === acquirer.acquirer_name ? (
                    <><Loader2 className="inline-block mr-2 h-4 w-4 animate-spin" /> Generating...</>
                  ) : "Acquisition Narrative"}
                </Button>
              </div>
              {errors[acquirer.acquirer_name] && (
                <div className="mt-2 p-2 bg-red-100 rounded text-red-700 text-sm border border-red-200">
                  {errors[acquirer.acquirer_name]}
                </div>
              )}
              {/* Inline Rationale */}
              {openRationale[acquirer.acquirer_name] && (
                <div className="mt-2 p-3 bg-green-50 rounded-xl text-green-900 text-sm border border-green-200 animate-fadein">
                  <span className="font-semibold">Rationale:</span> {acquirer.rationale || "No rationale available for this acquirer."}
                </div>
              )}
              {/* Inline Narrative */}
              {openNarrative[acquirer.acquirer_name] && (
                <div className="mt-2 p-3 bg-purple-50 rounded-xl text-purple-900 text-sm border border-purple-200 animate-fadein">
                  <span className="font-semibold">Acquisition Narrative:</span> {narratives[acquirer.acquirer_name] || "No narrative available for this acquirer."}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
      {/* Narrative Modal (optional, if you want to show narrative in a modal) */}
      {/*
      <Dialog open={narrativeModal.open} onOpenChange={open => setNarrativeModal({ open, acquirer: open ? narrativeModal.acquirer : null })}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Narrative for {narrativeModal.acquirer?.acquirer_name}</DialogTitle>
          </DialogHeader>
          <div className="mt-4 text-purple-900">
            {narratives[narrativeModal.acquirer?.acquirer_name || ""]}
          </div>
        </DialogContent>
      </Dialog>
      */}
      <style jsx global>{`
        @keyframes fadein {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadein {
          animation: fadein 0.5s ease both;
        }
        .generate-narrative-btn {
          transition: background 0.2s, color 0.2s, border 0.2s;
        }
        .generate-narrative-btn:hover:not(:disabled) {
          background: #ffb347 !important; /* orange */
          color: #fff !important;
          border-color: #ffb347 !important;
        }
      `}</style>
    </div>
  )
}