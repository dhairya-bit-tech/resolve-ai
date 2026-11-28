import React, { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../services/api";
import { getStatusBadge } from "./DashboardPage";
import { VALID_STATUS_TRANSITIONS, ComplaintStatus } from "@resolve-ai/shared";
import {
  ArrowLeft,
  Calendar,
  Building,
  Tag,
  Clock,
  FileText,
  Upload,
  Bot,
  CheckCircle,
  AlertCircle,
  History,
  Bell,
  Plus,
} from "lucide-react";

export function ComplaintDetailPage() {
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const [transitionStatus, setTransitionStatus] = useState<string>("");
  const [transitionDesc, setTransitionDesc] = useState<string>("");
  const [transitionError, setTransitionError] = useState<string | null>(null);
  const [reminderTitle, setReminderTitle] = useState<string>("");

  const { data: reminders } = useQuery({
    queryKey: ["complaint-reminders", id],
    queryFn: async () => {
      const res = await api.get(`/reminders`);
      return res.data.data.filter((r: any) => r.complaintId === id);
    },
  });

  const reminderMutation = useMutation({
    mutationFn: async (payload: { title: string; scheduledAt: string; complaintId: string }) => {
      await api.post("/reminders", payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["complaint-reminders", id] });
      setReminderTitle("");
    },
  });

  const { data, isLoading, error } = useQuery({
    queryKey: ["complaint", id],
    queryFn: async () => {
      const res = await api.get(`/complaints/${id}`);
      return res.data.data;
    },
  });

  const transitionMutation = useMutation({
    mutationFn: async ({ newStatus, description }: { newStatus: string; description: string }) => {
      const res = await api.post(`/complaints/${id}/transition`, { newStatus, description });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["complaint", id] });
      setTransitionStatus("");
      setTransitionDesc("");
      setTransitionError(null);
    },
    onError: (err: any) => {
      setTransitionError(err.response?.data?.error?.message || "Failed to update status");
    },
  });

  if (isLoading) {
    return <div className="p-12 text-center text-slate-500">Loading complaint details...</div>;
  }

  if (error || !data) {
    return (
      <div className="max-w-4xl mx-auto p-12 text-center">
        <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-3" />
        <h2 className="text-xl font-bold text-slate-900">Complaint Not Found</h2>
        <p className="text-sm text-slate-500 mt-1 mb-6">
          The requested complaint does not exist or you do not have permission to view it.
        </p>
        <Link to="/complaints" className="text-brand-600 font-semibold text-sm hover:underline">
          ← Back to Complaints
        </Link>
      </div>
    );
  }

  const currentStatus = data.status as ComplaintStatus;
  const allowedNextStatuses = VALID_STATUS_TRANSITIONS[currentStatus] || [];

  const handleStatusTransitionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!transitionStatus || !transitionDesc) return;
    transitionMutation.mutate({ newStatus: transitionStatus, description: transitionDesc });
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link
        to="/complaints"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-slate-800 mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Complaints
      </Link>

      {/* Main Header Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-slate-200">
          <div>
            <div className="flex items-center gap-3">
              <span className={`inline-flex px-3 py-1 rounded-full text-xs font-bold ${getStatusBadge(data.status)}`}>
                {data.status.replace(/_/g, " ")}
              </span>
              <span className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                Priority: {data.priority}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-2">
              {data.title}
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to={`/complaints/${id}/analyze`}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 shadow-sm transition-colors"
            >
              <Bot className="w-4 h-4 text-brand-600" />
              Run AI Analysis
            </Link>
            <Link
              to={`/complaints/${id}/letter`}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-brand-600 rounded-lg hover:bg-brand-500 shadow-sm transition-colors"
            >
              <FileText className="w-4 h-4" />
              Generate Legal Notice
            </Link>
          </div>
        </div>

        {/* Dispute Details Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-6 border-b border-slate-200 text-sm">
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Merchant</span>
            <span className="font-semibold text-slate-900 mt-0.5 flex items-center gap-1.5">
              <Building className="w-4 h-4 text-slate-400" />
              {data.companyName}
            </span>
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Category</span>
            <span className="font-semibold text-slate-900 mt-0.5 flex items-center gap-1.5">
              <Tag className="w-4 h-4 text-slate-400" />
              {data.category.replace(/_/g, " ")}
            </span>
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Purchase Value</span>
            <span className="font-semibold text-slate-900 mt-0.5">
              {data.purchaseAmount ? `₹${parseFloat(data.purchaseAmount).toLocaleString("en-IN")}` : "Not provided"}
            </span>
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Registered Date</span>
            <span className="font-semibold text-slate-900 mt-0.5 flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-slate-400" />
              {new Date(data.createdAt).toLocaleDateString()}
            </span>
          </div>
        </div>

        {/* Description Body */}
        <div className="pt-6">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-2">Grievance Narrative</h3>
          <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap bg-slate-50 p-4 rounded-xl border border-slate-100">
            {data.description}
          </p>
        </div>
      </div>

      {/* Two Column Layout: Evidence & Status Progression */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
        {/* Evidence & Documents Vault */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-200">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <FileText className="w-5 h-5 text-brand-600" />
              Supporting Evidence ({data.documents?.length || 0})
            </h2>
            <Link
              to={`/complaints/${id}/upload`}
              className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 bg-brand-50 text-brand-700 rounded-lg border border-brand-200 hover:bg-brand-100 transition-colors"
            >
              <Upload className="w-3.5 h-3.5" />
              Upload Document
            </Link>
          </div>

          <div className="mt-4">
            {data.documents?.length === 0 ? (
              <div className="p-8 text-center text-slate-500">
                <FileText className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                <p className="text-sm font-medium">No documents attached yet</p>
                <p className="text-xs text-slate-400 mt-1">
                  Upload invoices, warranty cards, or emails to trigger automatic AI data extraction.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {data.documents.map((doc: any) => (
                  <div key={doc.id} className="p-3.5 rounded-xl border border-slate-200 flex items-center justify-between text-sm">
                    <div>
                      <p className="font-semibold text-slate-900">{doc.originalName}</p>
                      <p className="text-xs text-slate-400">
                        {(doc.fileSize / 1024).toFixed(1)} KB • Status: {doc.processingStatus}
                      </p>
                    </div>
                    {doc.extraction && (
                      <span className="text-xs font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                        Extracted ({(doc.extraction.confidence * 100).toFixed(0)}%)
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Status Transition & Audit Trail */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2 pb-4 border-b border-slate-200">
            <History className="w-5 h-5 text-brand-600" />
            Status Progression & Audit Trail
          </h2>

          {/* Status Update Form */}
          {allowedNextStatuses.length > 0 && (
            <form onSubmit={handleStatusTransitionSubmit} className="mt-4 p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                Update Complaint State
              </span>

              {transitionError && (
                <p className="text-xs text-red-600 font-semibold">{transitionError}</p>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <select
                  value={transitionStatus}
                  onChange={(e) => setTransitionStatus(e.target.value)}
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-brand-500"
                >
                  <option value="">Select Next Status</option>
                  {allowedNextStatuses.map((s) => (
                    <option key={s} value={s}>
                      {s.replace(/_/g, " ")}
                    </option>
                  ))}
                </select>

                <input
                  type="text"
                  placeholder="Reason / action description..."
                  value={transitionDesc}
                  onChange={(e) => setTransitionDesc(e.target.value)}
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-brand-500"
                />
              </div>

              <button
                type="submit"
                disabled={transitionMutation.isPending || !transitionStatus || !transitionDesc}
                className="w-full py-1.5 px-3 rounded-lg bg-brand-600 text-white text-xs font-semibold hover:bg-brand-500 disabled:opacity-50 transition-colors"
              >
                {transitionMutation.isPending ? "Transitioning..." : "Record Status Transition"}
              </button>
            </form>
          )}

          {/* Immutable Events List */}
          <div className="mt-4 space-y-3">
            {data.events?.map((ev: any) => (
              <div key={ev.id} className="p-3 rounded-lg border border-slate-100 bg-slate-50/50 text-xs">
                <div className="flex items-center justify-between text-slate-500 mb-1">
                  <span className="font-semibold text-slate-700">
                    {ev.previousStatus} → {ev.newStatus}
                  </span>
                  <span>{new Date(ev.createdAt).toLocaleString()}</span>
                </div>
                <p className="text-slate-600">{ev.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Statutory Reminders & Timeline Follow-ups */}
      <div className="mt-8 bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-200 gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Bell className="w-5 h-5 text-brand-600" />
              Statutory Reminders & Escalation Follow-ups
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Set automated notifications for the 15-day notice period or upcoming Commission hearings.
            </p>
          </div>

          {/* Quick Schedule 15-day notice reminder */}
          <button
            onClick={() => {
              const in15Days = new Date();
              in15Days.setDate(in15Days.getDate() + 15);
              reminderMutation.mutate({
                title: "15-Day Merchant Notice Cure Period Expires",
                scheduledAt: in15Days.toISOString(),
                complaintId: id!,
              });
            }}
            disabled={reminderMutation.isPending}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-50 text-amber-800 border border-amber-200 rounded-lg text-xs font-semibold hover:bg-amber-100 transition-colors shrink-0"
          >
            <Clock className="w-3.5 h-3.5 text-amber-600" />
            + Auto 15-Day Cure Notice Reminder
          </button>
        </div>

        {/* Schedule Custom Reminder Input */}
        <div className="mt-4 flex gap-2">
          <input
            type="text"
            placeholder="Add custom reminder title (e.g. Call Nodal Grievance Officer)..."
            value={reminderTitle}
            onChange={(e) => setReminderTitle(e.target.value)}
            className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-brand-500"
          />
          <button
            onClick={() => {
              if (!reminderTitle.trim()) return;
              const in7Days = new Date();
              in7Days.setDate(in7Days.getDate() + 7);
              reminderMutation.mutate({
                title: reminderTitle.trim(),
                scheduledAt: in7Days.toISOString(),
                complaintId: id!,
              });
            }}
            disabled={reminderMutation.isPending || !reminderTitle.trim()}
            className="inline-flex items-center gap-1 px-4 py-2 bg-brand-600 text-white rounded-lg text-xs font-semibold hover:bg-brand-500 disabled:opacity-50 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            Add
          </button>
        </div>

        {/* Reminders List */}
        <div className="mt-4">
          {reminders && reminders.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {reminders.map((r: any) => (
                <div key={r.id} className="p-3 rounded-xl border border-slate-200 bg-slate-50/50 flex items-center justify-between text-xs">
                  <div>
                    <p className="font-semibold text-slate-800">{r.title}</p>
                    <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                      <Clock className="w-3 h-3 text-slate-400" />
                      Scheduled for {new Date(r.scheduledAt).toLocaleDateString()}
                    </p>
                  </div>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
                    {r.status}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-400 italic">No reminders scheduled for this dispute yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
