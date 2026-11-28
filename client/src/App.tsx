import React from "react";
import { Routes, Route, Link, useNavigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { LoginPage } from "./pages/LoginPage";
import { RegisterPage } from "./pages/RegisterPage";
import { DashboardPage } from "./pages/DashboardPage";
import { ComplaintListPage } from "./pages/ComplaintListPage";
import { CreateComplaintPage } from "./pages/CreateComplaintPage";
import { ComplaintDetailPage } from "./pages/ComplaintDetailPage";
import { DocumentUploadPage } from "./pages/DocumentUploadPage";
import { ComplaintAnalysisPage } from "./pages/ComplaintAnalysisPage";
import { AssistantPage } from "./pages/AssistantPage";
import { LetterEditorPage } from "./pages/LetterEditorPage";
import { AdminDashboardPage } from "./pages/AdminDashboardPage";
import { NotificationBell } from "./components/NotificationBell";
import { ScrollToTop } from "./components/ScrollToTop";
import { Shield, FileText, CheckCircle2, Bot, ArrowRight, LogOut, User as UserIcon, Lock } from "lucide-react";

export default function App() {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen flex flex-col font-sans">
      <ScrollToTop />
      {/* Top Header */}
      <header className="border-b border-slate-200 bg-white sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-brand-600 text-white flex items-center justify-center shadow-md shadow-brand-500/20">
              <Shield className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xl font-bold tracking-tight text-slate-900">ResolveAI</span>
              <span className="ml-2 text-xs font-semibold px-2 py-0.5 rounded bg-brand-50 text-brand-700 border border-brand-200">
                India Consumer Rights
              </span>
            </div>
          </Link>

          <nav className="flex items-center gap-3 sm:gap-6">
            {isAuthenticated ? (
              <>
                <Link to="/dashboard" className="text-sm font-semibold text-slate-700 hover:text-brand-600">
                  Dashboard
                </Link>
                <Link to="/complaints" className="text-sm font-semibold text-slate-700 hover:text-brand-600">
                  Complaints
                </Link>
                <Link to="/assistant" className="text-sm font-semibold text-slate-700 hover:text-brand-600 flex items-center gap-1.5">
                  <Bot className="w-4 h-4 text-brand-600" />
                  <span className="hidden sm:inline">AI Assistant</span>
                  <span className="sm:hidden">Assistant</span>
                </Link>
                {user?.role === "ADMIN" && (
                  <Link to="/admin" className="text-sm font-semibold text-red-600 hover:text-red-700 flex items-center gap-1">
                    <Lock className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Admin Portal</span>
                    <span className="sm:hidden">Admin</span>
                  </Link>
                )}

                <div className="flex items-center gap-2 sm:gap-3 pl-2 sm:pl-4 border-l border-slate-200">
                  <NotificationBell />
                  <span className="text-xs font-semibold px-2 sm:px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 flex items-center gap-1 max-w-[150px] sm:max-w-none truncate">
                    <UserIcon className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{user?.name}</span>
                  </span>
                  <button
                    onClick={handleLogout}
                    className="p-1.5 text-slate-400 hover:text-red-600 rounded-md hover:bg-slate-50 transition-colors"
                    title="Sign Out"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              </>
            ) : (
              <>
                <Link to="/assistant" className="text-sm font-medium text-slate-600 hover:text-slate-900">
                  AI Assistant
                </Link>
                <Link to="/login" className="text-sm font-medium text-slate-700 hover:text-brand-600">
                  Sign in
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center justify-center rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-brand-500 transition-colors"
                >
                  Get Started
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<LandingView />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/assistant" element={<AssistantPage />} />

          {/* Protected Consumer/Admin Routes */}
          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/complaints" element={<ComplaintListPage />} />
            <Route path="/complaints/new" element={<CreateComplaintPage />} />
            <Route path="/complaints/:id" element={<ComplaintDetailPage />} />
            <Route path="/complaints/:id/upload" element={<DocumentUploadPage />} />
            <Route path="/complaints/:id/analyze" element={<ComplaintAnalysisPage />} />
            <Route path="/complaints/:id/letter" element={<LetterEditorPage />} />
          </Route>

          {/* Protected Admin Only Routes */}
          <Route element={<ProtectedRoute allowedRoles={["ADMIN"]} />}>
            <Route path="/admin" element={<AdminDashboardPage />} />
          </Route>

          <Route path="*" element={<LandingView />} />
        </Routes>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-8">
        <div className="max-w-7xl mx-auto px-4 text-center text-xs text-slate-500 space-y-2">
          <p>© 2026 ResolveAI. Built in strict alignment with the Consumer Protection Act, 2019 (India).</p>
          <p className="max-w-3xl mx-auto text-slate-400">
            Disclaimer: ResolveAI is an AI-powered informational and document-assistance platform. It does not provide legal representation, legal advice, guarantee dispute outcomes, or automatically file cases with government consumer commissions or NCH. All generated letters and assessments require user verification.
          </p>
        </div>
      </footer>
    </div>
  );
}

function LandingView() {
  return (
    <div className="py-16 sm:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-50 border border-brand-200 text-brand-700 text-xs font-semibold mb-6">
            <Bot className="w-3.5 h-3.5" />
            Empowering Indian Consumers with Grounded AI
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-tight">
            Resolve consumer disputes with confidence and statutory backing
          </h1>
          <p className="mt-6 text-lg text-slate-600 leading-relaxed">
            Extract evidence from invoices, identify merchant violations, get grounded answers from the Consumer Protection Act 2019, and generate professional legal notice drafts ready for delivery.
          </p>
          <div className="mt-10 flex items-center justify-center gap-4">
            <Link
              to="/register"
              className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-6 py-3.5 text-base font-semibold text-white shadow-lg shadow-brand-500/25 hover:bg-brand-500 transition-all"
            >
              Start Free Complaint
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/assistant"
              className="inline-flex items-center gap-2 rounded-xl bg-white border border-slate-300 px-6 py-3.5 text-base font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Ask AI Rights Assistant
            </Link>
          </div>
        </div>

        {/* Feature Cards Grid */}
        <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-4">
              <FileText className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">Document Intelligence</h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Upload invoices, warranty cards, and merchant emails. AI extracts merchant details, warranty dates, and purchase totals with user confirmation.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-4">
              <Shield className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">Grounded Statutory RAG</h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Every assistant answer is grounded in verified legal texts from the Consumer Protection Act 2019 and official rules, complete with verifiable section citations.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">Formal Notice Generator</h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Synthesize formal dispute letters with chronologies, merchant liabilities, and statutory clauses, fully editable with version history and PDF export.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}


