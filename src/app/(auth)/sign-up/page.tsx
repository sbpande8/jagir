"use client";

export const dynamic = "force-dynamic";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import { EyeIcon, EyeOffIcon, Loader2Icon } from "lucide-react";

export default function SignUpPage() {
  const [form, setForm] = useState({ firstName: "", lastName: "", email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const supabase = createClient();

  function set(key: keyof typeof form) {
    return (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm((f) => ({ ...f, [key]: e.target.value }));
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!form.firstName || !form.email || !form.password) {
      toast.error("Please fill in all required fields.");
      return;
    }
    if (form.password.length < 8) {
      toast.error("Password must be at least 8 characters.");
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
      options: {
        data: { first_name: form.firstName, last_name: form.lastName },
        emailRedirectTo: `${window.location.origin}/api/auth/callback`,
      },
    });
    setLoading(false);
    if (error) {
      toast.error(error.message.includes("already registered")
        ? "An account with that email already exists."
        : error.message);
      return;
    }
    setDone(true);
  }

  if (done) {
    return (
      <div className="text-center space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-indigo-50 border border-indigo-200 flex items-center justify-center mx-auto">
          <span className="text-2xl">✉️</span>
        </div>
        <div>
          <h2 className="text-xl font-black tracking-tighter text-white">Check your inbox</h2>
          <p className="text-zinc-400 text-sm mt-2 leading-relaxed">
            We sent a confirmation link to{" "}
            <span className="font-semibold text-zinc-200">{form.email}</span>
          </p>
        </div>
        <p className="text-xs text-zinc-400 pt-3 border-t border-white/10">
          Didn&apos;t get it? Check your spam folder.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-black tracking-tighter text-white">Create your account</h1>
        <p className="text-zinc-400 text-sm mt-1.5">Start tracking your job search today.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label htmlFor="firstName" className="text-xs font-semibold text-zinc-400 uppercase tracking-wide">
              First name *
            </Label>
            <Input id="firstName" placeholder="Jane" value={form.firstName} onChange={set("firstName")} required className="h-11 bg-white/10 border-white/20 text-white placeholder:text-zinc-500 focus-visible:ring-indigo-400 focus-visible:border-indigo-400 rounded-lg" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="lastName" className="text-xs font-semibold text-zinc-400 uppercase tracking-wide">
              Last name
            </Label>
            <Input id="lastName" placeholder="Doe" value={form.lastName} onChange={set("lastName")} className="h-11 bg-white/10 border-white/20 text-white placeholder:text-zinc-500 focus-visible:ring-indigo-400 focus-visible:border-indigo-400 rounded-lg" />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="email" className="text-xs font-semibold text-zinc-400 uppercase tracking-wide">
            Email *
          </Label>
          <Input id="email" type="email" placeholder="jane@example.com" value={form.email} onChange={set("email")} required autoComplete="email" className="h-11 bg-white/10 border-white/20 text-white placeholder:text-zinc-500 focus-visible:ring-indigo-400 focus-visible:border-indigo-400 rounded-lg" />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="password" className="text-xs font-semibold text-zinc-400 uppercase tracking-wide">
            Password *
          </Label>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="Min. 8 characters"
              value={form.password}
              onChange={set("password")}
              required
              className="h-11 pr-10 bg-white/10 border-white/20 text-white placeholder:text-zinc-500 focus-visible:ring-indigo-400 focus-visible:border-indigo-400 rounded-lg"
            />
            <button type="button" onClick={() => setShowPassword((s) => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-200" tabIndex={-1}>
              {showPassword ? <EyeOffIcon className="w-4 h-4" /> : <EyeIcon className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <Button type="submit" disabled={loading} className="w-full h-11 bg-zinc-900 hover:bg-zinc-800 text-white font-bold rounded-lg shadow-sm mt-1">
          {loading && <Loader2Icon className="w-4 h-4 animate-spin mr-2" />}
          Create account
        </Button>
      </form>

      <p className="text-center text-sm text-zinc-400 pt-4 border-t border-white/10">
        Already have an account?{" "}
        <Link href="/sign-in" className="text-indigo-600 font-semibold hover:text-indigo-700">
          Sign in →
        </Link>
      </p>
    </div>
  );
}
