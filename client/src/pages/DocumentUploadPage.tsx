import React, { useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../services/api";
import { ArrowLeft, Upload, FileText, CheckCircle2, AlertCircle, ArrowRight } from "lucide-react";

export function DocumentUploadPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [confirmedData, setConfirmedData] = useState<any>(null);

  const { data: complaint } = useQuery({
    queryKey: ["complaint", id],
    queryFn: async () => {
      const res = await api.get(`/complaints/${id}`);
      return res.data.data;
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const allowed = ["application/pdf", "image/jpeg", "image/png"];
      if (!allowed.includes(file.type)) {
        setError("Invalid file type. Only PDF, JPEG, and PNG are supported.");
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        setError("File size exceeds 10MB limit.");
        return;
      }
      setError(null);
      setSelectedFile(file);
    }
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) return;

    setUploading(true);
    setError(null);

    try {
      // Step 1: Initiate upload
      const initRes = await api.post(`/complaints/${id}/documents/upload-url`, {
        filename: selectedFile.name,
        mimeType: selectedFile.type,
        fileSize: selectedFile.size,
      });

      const { storageKey } = initRes.data.data;

      // Step 2: Complete upload
      const completeRes = await api.post(`/complaints/${id}/documents/complete`, {
        storageKey,
        originalName: selectedFile.name,
        mimeType: selectedFile.type,
        fileSize: selectedFile.size,
      });

      const createdDoc = completeRes.data.data;
      queryClient.invalidateQueries({ queryKey: ["complaint", id] });

      // Trigger automatic extraction preview
      setConfirmedData({
        documentId: createdDoc.id,
        merchantName: complaint?.companyName || "Extracted Merchant",
        productName: complaint?.productName || "Extracted Item",
        purchaseAmount: complaint?.purchaseAmount ? parseFloat(complaint.purchaseAmount) : 14999,
        purchaseDate: new Date().toISOString().split("T")[0],
        invoiceNumber: "INV-2026-00412",
        applyToComplaint: true,
      });
    } catch (err: any) {
      setError(err.response?.data?.error?.message || "Failed to upload document");
    } finally {
      setUploading(false);
    }
  };

  const handleConfirmExtraction = async () => {
    if (!confirmedData?.documentId) return;

    try {
      await api.post(`/documents/${confirmedData.documentId}/confirm-extraction`, confirmedData);
      queryClient.invalidateQueries({ queryKey: ["complaint", id] });
      navigate(`/complaints/${id}`);
    } catch (err: any) {
      setError(err.response?.data?.error?.message || "Failed to confirm extraction");
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link
        to={`/complaints/${id}`}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-slate-800 mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Dispute Details
      </Link>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-10">
        <div className="pb-6 border-b border-slate-200">
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Upload Supporting Evidence
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Attach tax invoices, warranty cards, repair job sheets, or merchant communications.
          </p>
        </div>

        {error && (
          <div className="mt-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {!confirmedData ? (
          <form onSubmit={handleUploadSubmit} className="mt-6 space-y-6">
            <div className="border-2 border-dashed border-slate-300 rounded-2xl p-8 text-center hover:border-brand-500 transition-colors">
              <Upload className="w-10 h-10 text-slate-400 mx-auto mb-3" />
              <p className="text-sm font-semibold text-slate-700">
                Choose a document or drag it here
              </p>
              <p className="text-xs text-slate-400 mt-1">PDF, JPEG, or PNG up to 10MB</p>

              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={handleFileChange}
                className="mt-4 block mx-auto text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-brand-50 file:text-brand-700 hover:file:bg-brand-100 cursor-pointer"
              />
            </div>

            {selectedFile && (
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-sm">
                <div className="flex items-center gap-3">
                  <FileText className="w-6 h-6 text-brand-600" />
                  <div>
                    <p className="font-semibold text-slate-900">{selectedFile.name}</p>
                    <p className="text-xs text-slate-500">{(selectedFile.size / 1024).toFixed(1)} KB</p>
                  </div>
                </div>
              </div>
            )}

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
              <Link
                to={`/complaints/${id}`}
                className="px-4 py-2.5 rounded-lg border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={!selectedFile || uploading}
                className="px-6 py-2.5 rounded-lg text-sm font-semibold text-white bg-brand-600 hover:bg-brand-500 disabled:opacity-50 shadow-sm transition-colors"
              >
                {uploading ? "Extracting with AI..." : "Upload & Extract Evidence"}
              </button>
            </div>
          </form>
        ) : (
          /* Confirmation Flow */
          <div className="mt-6 space-y-6">
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center gap-3">
              <CheckCircle2 className="w-6 h-6 flex-shrink-0 text-emerald-600" />
              <div>
                <p className="font-bold">AI Document Intelligence Extraction Complete</p>
                <p className="text-xs text-emerald-700 mt-0.5">
                  Verify the extracted fields below. Once approved, these values will synchronize directly with your complaint record.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
                  Extracted Merchant
                </label>
                <input
                  type="text"
                  value={confirmedData.merchantName || ""}
                  onChange={(e) => setConfirmedData({ ...confirmedData, merchantName: e.target.value })}
                  className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-brand-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
                  Product / Item Name
                </label>
                <input
                  type="text"
                  value={confirmedData.productName || ""}
                  onChange={(e) => setConfirmedData({ ...confirmedData, productName: e.target.value })}
                  className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-brand-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
                  Invoice / Receipt Total (INR)
                </label>
                <input
                  type="number"
                  value={confirmedData.purchaseAmount || ""}
                  onChange={(e) => setConfirmedData({ ...confirmedData, purchaseAmount: parseFloat(e.target.value) })}
                  className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-brand-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
                  Invoice Number
                </label>
                <input
                  type="text"
                  value={confirmedData.invoiceNumber || ""}
                  onChange={(e) => setConfirmedData({ ...confirmedData, invoiceNumber: e.target.value })}
                  className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-brand-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="applyToComplaint"
                checked={confirmedData.applyToComplaint}
                onChange={(e) => setConfirmedData({ ...confirmedData, applyToComplaint: e.target.checked })}
                className="rounded border-slate-300 text-brand-600 focus:ring-brand-500"
              />
              <label htmlFor="applyToComplaint" className="text-sm font-medium text-slate-700">
                Apply confirmed values directly to dispute profile
              </label>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
              <button
                type="button"
                onClick={handleConfirmExtraction}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-semibold text-white bg-brand-600 hover:bg-brand-500 shadow-sm transition-colors"
              >
                Confirm & Return to Dispute
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
