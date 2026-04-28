import Link from "next/link";
import { Button } from "@/components/ui/button";
import { CheckCircleIcon } from "lucide-react";

export default function ConfirmPage() {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 text-center">
      <div className="w-16 h-16 rounded-full bg-emerald-50 flex items-center justify-center mx-auto mb-4">
        <CheckCircleIcon className="w-8 h-8 text-emerald-500" />
      </div>
      <h1 className="text-2xl font-bold text-slate-900 mb-2">
        Email confirmed!
      </h1>
      <p className="text-slate-500 text-sm leading-relaxed mb-6">
        Your account is active. Let&apos;s set up your profile so we can find
        the right jobs for you.
      </p>
      <Link href="/onboarding">
        <Button className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-8 py-5">
          Set up my profile →
        </Button>
      </Link>
    </div>
  );
}
