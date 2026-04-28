import { SearchIcon } from "lucide-react";

export default function JobsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Find Jobs</h1>
        <p className="text-slate-500 text-sm mt-1">
          Personalised job listings matched to your profile.
        </p>
      </div>
      <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
        <div className="w-14 h-14 rounded-2xl bg-slate-50 flex items-center justify-center mx-auto mb-4">
          <SearchIcon className="w-7 h-7 text-slate-400" />
        </div>
        <h3 className="font-semibold text-slate-900 mb-2">
          Job listings coming soon
        </h3>
        <p className="text-sm text-slate-500 max-w-sm mx-auto">
          Live job matching from Adzuna — filtered to your location, titles, and
          industry — arriving in Phase 3.
        </p>
      </div>
    </div>
  );
}
