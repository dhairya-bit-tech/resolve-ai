import React from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { api } from "../services/api";
import { useAuth } from "../context/AuthContext";
import {
  FileText,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Plus,
  ArrowRight,
  Shield,
  Bot,
  Search,
} from "lucide-react";

export function DashboardPage() {
  const { user } = useAuth();

  const { data, isLoading } = useQuery({
    queryKey: ["complaints", "dashboard"],
    queryFn: async () => {
      const res = await api.get("/complaints?limit=5");
      return res.data;
    },
  });

  const complaints = data?.data || [];
  const pagination = data?.pagination || { total: 0 };

  const totalCount = pagination.total || 0;
  const activeCount = complaints.filter(
    (c: any) => c.status !== "RESOLVED" && c.status !== "CLOSED"
  ).length;
  const resolvedCount = complaints.filter((c: any) => c.status === "RESOLVED").length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Welcome Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 border-b border-slate-200 gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Welcome back, {user?.name}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Consumer Rights Command Center • Governed under the Consumer Protection Act, 2019
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            to="/assistant"
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 shadow-sm transition-colors"
          >
            <Bot className="w-4 h-4 text-brand-600" />
            Ask AI Assistant
          </Link>
          <Link
            to="/complaints/new"
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-brand-600 rounded-lg hover:bg-brand-500 shadow-sm transition-colors"
          >
            <Plus className="w-4 h-4" />
            New Complaint
          </Link>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-6">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Complaints</p>
            <p className="text-2xl font-bold text-slate-900">{isLoading ? "..." : totalCount}</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Active Disputes</p>
            <p className="text-2xl font-bold text-slate-900">{isLoading ? "..." : activeCount}</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Resolved</p>
            <p className="text-2xl font-bold text-slate-900">{isLoading ? "..." : resolvedCount}</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <Shield className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Protection Status</p>
            <p className="text-sm font-bold text-slate-900">Protected (CPA 2019)</p>
          </div>
        </div>
      </div>

      {/* Recent Complaints Table */}
      <div className="mt-8 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">Recent Complaints</h2>
          <Link
            to="/complaints"
            className="text-sm font-semibold text-brand-600 hover:text-brand-500 inline-flex items-center gap-1"
          >
            View all
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {isLoading ? (
          <div className="p-12 text-center text-slate-500">Loading complaints...</div>
        ) : complaints.length === 0 ? (
          <div className="p-12 text-center">
            <FileText className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <h3 className="text-base font-semibold text-slate-900">No complaints registered yet</h3>
            <p className="text-sm text-slate-500 max-w-sm mx-auto mt-1 mb-4">
              File your first consumer dispute to extract documents and generate legal letters.
            </p>
            <Link
              to="/complaints/new"
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-brand-600 rounded-lg hover:bg-brand-500 shadow-sm transition-colors"
            >
              <Plus className="w-4 h-4" />
              File New Complaint
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3">Title / Dispute</th>
                  <th className="px-6 py-3">Merchant</th>
                  <th className="px-6 py-3">Category</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3">Priority</th>
                  <th className="px-6 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {complaints.map((c: any) => (
                  <tr key={c.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-6 py-4 font-semibold text-slate-900 max-w-xs truncate">
                      {c.title}
                    </td>
                    <td className="px-6 py-4 text-slate-600">{c.companyName}</td>
                    <td className="px-6 py-4 text-xs font-medium text-slate-500">
                      {c.category.replace(/_/g, " ")}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${getStatusBadge(c.status)}`}>
                        {c.status.replace(/_/g, " ")}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`text-xs font-semibold ${c.priority === "HIGH" || c.priority === "URGENT" ? "text-red-600" : "text-slate-500"}`}>
                        {c.priority}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Link
                        to={`/complaints/${c.id}`}
                        className="text-brand-600 hover:text-brand-500 font-semibold text-xs"
                      >
                        Inspect →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export function getStatusBadge(status: string) {
  switch (status) {
    case "DRAFT":
      return "bg-slate-100 text-slate-700 border border-slate-200";
    case "SUBMITTED":
      return "bg-blue-50 text-blue-700 border border-blue-200";
    case "UNDER_REVIEW":
      return "bg-indigo-50 text-indigo-700 border border-indigo-200";
    case "WAITING_FOR_RESPONSE":
      return "bg-amber-50 text-amber-700 border border-amber-200";
    case "RESOLVED":
      return "bg-emerald-50 text-emerald-700 border border-emerald-200";
    case "CLOSED":
      return "bg-slate-200 text-slate-800 border border-slate-300";
    default:
      return "bg-slate-100 text-slate-700";
  }
}
