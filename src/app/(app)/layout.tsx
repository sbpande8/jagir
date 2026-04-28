import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import AppShell from "@/components/layout/AppShell";
import type { ProfileRow } from "@/types/database";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/sign-in");

  const { data } = await supabase
    .from("profiles")
    .select("first_name, last_name, email, onboarding_completed")
    .eq("id", user.id)
    .single();

  const profile = data as Pick<
    ProfileRow,
    "first_name" | "last_name" | "email" | "onboarding_completed"
  > | null;

  if (!profile?.onboarding_completed) redirect("/onboarding");

  return (
    <AppShell
      firstName={profile.first_name ?? ""}
      lastName={profile.last_name ?? ""}
      email={profile.email}
    >
      {children}
    </AppShell>
  );
}
