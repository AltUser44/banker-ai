"use client"
import { useRouter, useParams } from "next/navigation"
import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"

export default function NarrativePage() {
  const router = useRouter()
  const params = useParams()
  const acquirerName = decodeURIComponent(String(params.acquirer))
  const [narrative, setNarrative] = useState<string | null>(null)
  const [acquirer, setAcquirer] = useState<any>(null)

  useEffect(() => {
    // Retrieve narrative and acquirer from localStorage
    const narratives = JSON.parse(localStorage.getItem("narratives") || "{}")
    const acquirers = JSON.parse(localStorage.getItem("acquirerResults") || "[]")
    setNarrative(narratives[acquirerName] || null)
    setAcquirer(acquirers.find((a: any) => a.acquirer_name === acquirerName) || null)
  }, [acquirerName])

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

  if (!acquirer) {
    return <div className="p-8 text-center text-lg text-gray-600">Acquirer not found. <Button onClick={() => router.push("/results")}>Back to Results</Button></div>
  }

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-blue-50 via-purple-50 to-pink-100 flex flex-col items-center justify-center px-2 py-8">
      <div className="w-full max-w-2xl p-4 sm:p-8">
        <Button variant="outline" className="mb-6 text-obrNavy font-bold" onClick={() => router.push("/results")}>Back to Results</Button>
        <div className="rounded-3xl bg-white/95 shadow-2xl border-0 p-8 mb-8 transition-transform duration-300 hover:scale-105 hover:rotate-1 hover:shadow-3xl animate-fadein">
          <div className="flex items-center gap-2 mb-2">
            <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getTypeColor(acquirer.acquirer_type)}`}>{acquirer.acquirer_type}</span>
            <span className="text-2xl font-bold text-blue-900">{acquirer.acquirer_name}</span>
          </div>
          <div className="text-blue-600 text-base mb-2">Industry Focus: {acquirer.industry_focus}</div>
          {acquirer.recent_acquisitions && acquirer.recent_acquisitions.length > 0 && (
            <div className="text-gray-700 text-base mb-4">
              <span className="font-medium">Recent Acquisitions:</span> {acquirer.recent_acquisitions.join(", ")}
            </div>
          )}
          {narrative ? (
            <div className="mt-2 p-4 bg-purple-50 rounded-xl text-purple-900 text-base border border-purple-200 animate-fadein shadow-lg">
              <span className="font-semibold">Narrative:</span> {narrative}
            </div>
          ) : (
            <div className="mt-2 p-4 bg-yellow-50 rounded-xl text-yellow-900 text-base border border-yellow-200 animate-fadein shadow-lg">
              No narrative found. Please generate one from the results page.
            </div>
          )}
        </div>
      </div>
      <style jsx global>{`
        @keyframes fadein {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadein {
          animation: fadein 0.5s ease both;
        }
      `}</style>
    </div>
  )
} 