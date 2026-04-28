import { ClipboardListIcon } from "lucide-react";

export default function ApplicationsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Applications</h1>
        <p className="text-slate-500 text-sm mt-1">
          Track every application through your pipeline.
        </p>
      </div>
      <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
        <div className="w-14 h-14 rounded-2xl bg-slate-50 flex items-center justify-center mx-auto mb-4">
          <ClipboardListIcon className="w-7 h-7 text-slate-400" />
        </div>
        <h3 className="font-semibold text-slate-900 mb-2">
          Applications tracker coming soon
        </h3>
        <p className="text-sm text-slate-500 max-w-sm mx-auto">
          Full CRUD pipeline — Applied, Recruiter Screen, Interview Loop, Offer,
          Rejection — arriving in Phase 5.
        </p>
      </div>
    </div>
  );
}
