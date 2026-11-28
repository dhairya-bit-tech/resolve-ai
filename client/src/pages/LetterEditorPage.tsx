import React, { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, API_BASE_URL } from "../services/api";
import {
  ArrowLeft,
  FileText,
  Printer,
  Save,
  CheckCircle2,
  AlertTriangle,
  History,
} from "lucide-react";

export function LetterEditorPage() {
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();

  const [activeDraft, setActiveDraft] = useState<any>(null);
  const [confirmedByConsumer, setConfirmedByConsumer] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Load existing drafts or generate initial
  const { data: drafts, isLoading } = useQuery({
    queryKey: ["complaint-drafts", id],
    queryFn: async () => {
      const res = await api.get(`/complaints/${id}/drafts`);
      if (res.data.data.length === 0) {
        // Trigger initial draft creation
        const genRes = await api.post(`/complaints/${id}/generate-letter`);
        return [genRes.data.data];
      }
      return res.data.data;
    },
  });

  const currentDraft = activeDraft || (drafts && drafts[0]);

  const saveMutation = useMutation({
    mutationFn: async (updatedContent: any) => {
      const res = await api.post(`/complaints/${id}/drafts`, { content: updatedContent });
      return res.data.data;
    },
    onSuccess: (newDraft) => {
      queryClient.invalidateQueries({ queryKey: ["complaint-drafts", id] });
      setActiveDraft(newDraft);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    },
  });

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center text-slate-500">
        <FileText className="w-12 h-12 text-brand-600 mx-auto animate-pulse mb-3" />
        <h2 className="text-xl font-bold text-slate-900">Synthesizing Formal Notice of Dispute...</h2>
        <p className="text-xs text-slate-400 mt-1">Applying provisions of Consumer Protection Act, 2019...</p>
      </div>
    );
  }

  const content = currentDraft?.content || {};

  const handleFieldChange = (field: string, value: any) => {
    setActiveDraft({
      ...currentDraft,
      content: {
        ...content,
        [field]: value,
      },
    });
  };

  const handlePrintExport = () => {
    if (!currentDraft?.id) return;
    window.open(`${API_BASE_URL}/drafts/${currentDraft.id}/export`, "_blank");
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <Link
          to={`/complaints/${id}`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-slate-800"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Dispute Details
        </Link>

        {/* Draft Versions Dropdown */}
        {drafts && drafts.length > 1 && (
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-500">Version:</span>
            <select
              value={currentDraft?.id}
              onChange={(e) => {
                const found = drafts.find((d: any) => d.id === e.target.value);
                setActiveDraft(found);
              }}
              className="text-xs rounded-lg border border-slate-300 px-2 py-1 font-semibold"
            >
              {drafts.map((d: any) => (
                <option key={d.id} value={d.id}>
                  Version {d.version} ({new Date(d.createdAt).toLocaleDateString()})
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Editor Main Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-slate-200 gap-4">
          <div>
            <span className="text-xs font-bold px-2.5 py-0.5 rounded bg-brand-50 text-brand-700 border border-brand-200">
              Formal Notice Draft • Version {currentDraft?.version || 1}
            </span>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight mt-1">
              Complaint Notice Editor & PDF Export
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => saveMutation.mutate(currentDraft?.content)}
              disabled={saveMutation.isPending}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 shadow-sm transition-colors"
            >
              <Save className="w-4 h-4" />
              {saveMutation.isPending ? "Saving..." : "Save Version"}
            </button>

            <button
              type="button"
              onClick={handlePrintExport}
              disabled={!confirmedByConsumer}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-brand-600 rounded-lg hover:bg-brand-500 disabled:opacity-50 shadow-sm transition-colors"
              title={!confirmedByConsumer ? "Please confirm factual accuracy before exporting" : ""}
            >
              <Printer className="w-4 h-4" />
              Export / Print PDF
            </button>
          </div>
        </div>

        {saveSuccess && (
          <div className="mt-4 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            New draft version saved successfully!
          </div>
        )}

        {/* Notice Form Fields */}
        <div className="mt-6 space-y-6">
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
              Subject Line
            </label>
            <input
              type="text"
              value={content.subject || ""}
              onChange={(e) => handleFieldChange("subject", e.target.value)}
              className="mt-1 block w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm font-semibold text-slate-900 focus:border-brand-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                Recipient (Merchant / Company)
              </label>
              <input
                type="text"
                value={content.merchantInfo?.name || ""}
                onChange={(e) =>
                  handleFieldChange("merchantInfo", { ...content.merchantInfo, name: e.target.value })
                }
                className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-brand-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                Complainant Name
              </label>
              <input
                type="text"
                value={content.consumerInfo?.name || ""}
                onChange={(e) =>
                  handleFieldChange("consumerInfo", { ...content.consumerInfo, name: e.target.value })
                }
                className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-brand-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
              Purchase & Transaction Details
            </label>
            <input
              type="text"
              value={content.purchaseDetails || ""}
              onChange={(e) => handleFieldChange("purchaseDetails", e.target.value)}
              className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-brand-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
              Grievance Narrative & Deficiencies
            </label>
            <textarea
              rows={4}
              value={content.issueDescription || ""}
              onChange={(e) => handleFieldChange("issueDescription", e.target.value)}
              className="mt-1 block w-full rounded-lg border border-slate-300 p-3 text-sm text-slate-900 focus:border-brand-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
              Redressal & Relief Demanded
            </label>
            <textarea
              rows={3}
              value={content.requestedResolution || ""}
              onChange={(e) => handleFieldChange("requestedResolution", e.target.value)}
              className="mt-1 block w-full rounded-lg border border-slate-300 p-3 text-sm text-slate-900 focus:border-brand-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
              Statutory Consequence Notice (15-Day Cure Period)
            </label>
            <textarea
              rows={2}
              value={content.closingStatement || ""}
              onChange={(e) => handleFieldChange("closingStatement", e.target.value)}
              className="mt-1 block w-full rounded-lg border border-slate-300 p-3 text-sm text-slate-900 focus:border-brand-500 focus:outline-none"
            />
          </div>

          {/* Mandatory Consumer Approval Guardrail */}
          <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 space-y-2">
            <div className="flex items-start gap-3">
              <input
                type="checkbox"
                id="consumerApproval"
                checked={confirmedByConsumer}
                onChange={(e) => setConfirmedByConsumer(e.target.checked)}
                className="mt-1 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
              />
              <label htmlFor="consumerApproval" className="text-xs text-amber-900 font-medium">
                <strong>Mandatory Verification:</strong> I confirm that I have reviewed this AI-assisted legal notice draft. All factual statements, dates, purchase amounts, and merchant details are accurate and verified by me. I understand ResolveAI provides document drafting assistance and does not act as legal counsel or automate judicial filings.
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
