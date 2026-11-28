import React, { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useQuery, useMutation } from "@tanstack/react-query";
import { api } from "../services/api";
import {
  ArrowLeft,
  Bot,
  AlertTriangle,
  CheckCircle2,
  HelpCircle,
  Shield,
  Star,
  FileText,
} from "lucide-react";

export function ComplaintAnalysisPage() {
  const { id } = useParams<{ id: string }>();
  const [rating, setRating] = useState<number>(5);
  const [feedbackText, setFeedbackText] = useState("");
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);

  const { data, isLoading, error } = useQuery({
    queryKey: ["complaint-analysis", id],
    queryFn: async () => {
      const res = await api.post(`/ai/complaints/${id}/analyze`);
      return res.data.data;
    },
    staleTime: 5 * 60 * 1000,
  });

  const feedbackMutation = useMutation({
    mutationFn: async () => {
      await api.post("/ai/feedback", {
        generationId: "00000000-0000-0000-0000-000000000000",
        rating,
        feedback: feedbackText,
      });
    },
    onSuccess: () => {
      setFeedbackSubmitted(true);
    },
  });

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <Bot className="w-12 h-12 text-brand-600 mx-auto animate-bounce mb-4" />
        <h2 className="text-xl font-bold text-slate-900">Analyzing Consumer Dispute with Gemini...</h2>
        <p className="text-sm text-slate-500 max-w-md mx-auto mt-2">
          Evaluating evidence against the Consumer Protection Act, 2019, identifying legal grounds and missing information...
        </p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <AlertTriangle className="w-12 h-12 text-red-500 mx-auto mb-3" />
        <h2 className="text-xl font-bold text-slate-900">Analysis Could Not Be Generated</h2>
        <p className="text-sm text-slate-500 mt-1 mb-6">
          Unable to run AI analysis on this complaint. Please verify complaint details and retry.
        </p>
        <Link to={`/complaints/${id}`} className="text-brand-600 font-semibold text-sm hover:underline">
          ← Back to Complaint
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <Link
        to={`/complaints/${id}`}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-slate-800"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Dispute Details
      </Link>

      {/* Header */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8">
        <div className="flex items-center gap-3 pb-4 border-b border-slate-200">
          <div className="w-10 h-10 rounded-xl bg-brand-50 text-brand-700 flex items-center justify-center">
            <Bot className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded bg-brand-50 text-brand-700 border border-brand-200">
              Gemini Structured Assessment • Confidence: {data.confidenceLevel}
            </span>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight mt-1">
              AI Consumer Dispute Assessment
            </h1>
          </div>
        </div>

        {/* Executive Summary */}
        <div className="mt-6">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Executive Summary</h3>
          <p className="text-sm text-slate-700 leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-100">
            {data.summary}
          </p>
        </div>

        {/* Main Issues & Legal Grounds */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
          <div className="p-5 rounded-xl border border-slate-200 bg-white">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 mb-3">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              Core Issues Identified
            </h3>
            <ul className="space-y-2 text-sm text-slate-600 list-disc list-inside">
              {data.mainIssues?.map((issue: string, idx: number) => (
                <li key={idx}>{issue}</li>
              ))}
            </ul>
          </div>

          <div className="p-5 rounded-xl border border-slate-200 bg-white">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 mb-3">
              <Shield className="w-4 h-4 text-brand-600" />
              Consumer Protection Act (2019) Grounds
            </h3>
            <ul className="space-y-2 text-sm text-slate-600 list-disc list-inside">
              {data.legalGroundsReference?.map((ground: string, idx: number) => (
                <li key={idx} className="font-medium text-slate-800">{ground}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* Evidence Gaps & Missing Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
          <div className="p-5 rounded-xl border border-red-100 bg-red-50/40">
            <h3 className="text-sm font-bold text-red-900 flex items-center gap-2 mb-3">
              <AlertTriangle className="w-4 h-4 text-red-500" />
              Evidence Gaps & Proof Needed
            </h3>
            <ul className="space-y-2 text-xs text-red-800 list-disc list-inside">
              {data.evidenceGaps?.map((gap: string, idx: number) => (
                <li key={idx}>{gap}</li>
              ))}
            </ul>
          </div>

          <div className="p-5 rounded-xl border border-blue-100 bg-blue-50/40">
            <h3 className="text-sm font-bold text-blue-900 flex items-center gap-2 mb-3">
              <HelpCircle className="w-4 h-4 text-blue-500" />
              Questions to Put to Merchant
            </h3>
            <ul className="space-y-2 text-xs text-blue-800 list-disc list-inside">
              {data.questionsToAskMerchant?.map((q: string, idx: number) => (
                <li key={idx}>{q}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* Actionable Next Steps */}
        <div className="mt-6 p-5 rounded-xl border border-slate-200 bg-slate-50">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 mb-3">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            Recommended Next Steps
          </h3>
          <ol className="space-y-2 text-sm text-slate-700 list-decimal list-inside">
            {data.suggestedNextSteps?.map((step: string, idx: number) => (
              <li key={idx}>{step}</li>
            ))}
          </ol>
        </div>

        {/* Legal Disclaimer */}
        <div className="mt-6 p-4 rounded-xl bg-slate-100 border border-slate-200 text-xs text-slate-500">
          <p className="font-semibold text-slate-700">Statutory Informational Disclaimer:</p>
          <p>{data.disclaimer}</p>
        </div>

        {/* User Feedback */}
        <div className="mt-8 pt-6 border-t border-slate-200">
          <h4 className="text-sm font-bold text-slate-900 mb-2">Was this analysis helpful?</h4>
          {feedbackSubmitted ? (
            <p className="text-xs font-semibold text-emerald-600">Thank you for your feedback!</p>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    aria-label={`Rate ${star} star${star > 1 ? "s" : ""}`}
                    onClick={() => setRating(star)}
                    className="p-1 text-amber-400 hover:scale-110 transition-transform"
                  >
                    <Star className={`w-5 h-5 ${star <= rating ? "fill-amber-400" : ""}`} />
                  </button>
                ))}
              </div>
              <textarea
                placeholder="Optional comments or suggestions..."
                value={feedbackText}
                onChange={(e) => setFeedbackText(e.target.value)}
                rows={2}
                className="w-full text-xs rounded-lg border border-slate-300 p-2.5 focus:border-brand-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => feedbackMutation.mutate()}
                className="px-4 py-1.5 text-xs font-semibold text-white bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors"
              >
                Submit Feedback
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
