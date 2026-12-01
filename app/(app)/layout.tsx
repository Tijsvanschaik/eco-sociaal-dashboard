import { getAuthUser } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

// Auth gate for all /(app)/* routes. Unauthenticated users are redirected to /login.
export default async function AuthenticatedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getAuthUser();

  if (!user) {
    redirect("/login");
  }

  return <div className="min-h-dvh">{children}</div>;
}
