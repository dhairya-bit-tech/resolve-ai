import React from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "../services/api";
import {
  Users,
  FileText,
  Shield,
  Bot,
  Activity,
  Database,
  ArrowRight,
  BookOpen,
} from "lucide-react";

export function AdminDashboardPage() {
  const { data: analytics, isLoading } = useQuery({
    queryKey: ["admin-analytics"],
    queryFn: async () => {
      const res = await api.get("/admin/analytics");
      return res.data.data;
    },
  });

  const { data: sources } = useQuery({
    queryKey: ["admin-sources"],
    queryFn: async () => {
      const res = await api.get("/admin/knowledge-sources");
      return res.data.data;
    },
  });

  const { data: usersData } = useQuery({
    queryKey: ["admin-users"],
    queryFn: async () => {
      const res = await api.get("/admin/users?limit=10");
      return res.data.data;
    },
  });

  if (isLoading) {
    return <div className="p-12 text-center text-slate-500">Loading admin oversight portal...</div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Title */}
      <div className="pb-6 border-b border-slate-200 flex items-center justify-between">
        <div>
          <span className="text-xs font-bold px-2 py-0.5 rounded bg-red-50 text-red-700 border border-red-200">
            Administrative Oversight
          </span>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
            ResolveAI Platform Control Center
          </h1>
        </div>
      </div>

      {/* Analytics KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Users</p>
            <p className="text-2xl font-bold text-slate-900">{analytics?.totalUsers || 0}</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Complaints Registered</p>
            <p className="text-2xl font-bold text-slate-900">{analytics?.totalComplaints || 0}</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <Database className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Evidence Files</p>
            <p className="text-2xl font-bold text-slate-900">{analytics?.totalDocuments || 0}</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
            <Bot className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">AI Operations</p>
            <p className="text-2xl font-bold text-slate-900">{analytics?.totalGenerations || 0}</p>
          </div>
        </div>
      </div>

      {/* Two Columns: Knowledge Base & Users */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Grounded Knowledge Sources */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-200">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-brand-600" />
              Approved Legal Sources ({sources?.length || 0})
            </h2>
          </div>

          <div className="mt-4 space-y-3">
            {sources?.map((s: any) => (
              <div key={s.id} className="p-4 rounded-xl border border-slate-200 text-sm">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-slate-900">{s.title}</h3>
                  <span className="text-xs px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 font-semibold border border-emerald-200">
                    {s.approvalStatus}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1">{s.description}</p>
                <div className="mt-3 flex items-center justify-between text-xs text-slate-400">
                  <span>Type: {s.sourceType} • Chunks: {s._count?.chunks || 0}</span>
                  <span>Last Ingested: {s.lastIngestedAt ? new Date(s.lastIngestedAt).toLocaleDateString() : "Pending"}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* User Directory */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2 pb-4 border-b border-slate-200">
            <Users className="w-5 h-5 text-brand-600" />
            Registered Platform Users
          </h2>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-200">
                <tr>
                  <th className="px-4 py-2.5">Name</th>
                  <th className="px-4 py-2.5">Email</th>
                  <th className="px-4 py-2.5">Role</th>
                  <th className="px-4 py-2.5">Complaints</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {usersData?.map((u: any) => (
                  <tr key={u.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-semibold text-slate-900">{u.name}</td>
                    <td className="px-4 py-3">{u.email}</td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 rounded bg-slate-100 font-medium">
                        {u.role}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-semibold text-slate-900">
                      {u._count?.complaints || 0}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
