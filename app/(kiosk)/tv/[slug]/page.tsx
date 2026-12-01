import { PublicSurface } from "@/components/public/public-surface";
import { getPublicDashboardBySlug } from "@/lib/public-dashboard";
import { createAnonClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";

type Params = Promise<{ slug: string }>;

// Cookie-free anon client + revalidate enables ISR for public dashboard data.
// Meta refresh keeps long-lived kiosk tabs from going stale when the tab stays open.
export const revalidate = 60;

export default async function TvScreen({ params }: { params: Params }) {
  const { slug } = await params;
  const supabase = createAnonClient();
  const dashboard = await getPublicDashboardBySlug(supabase, slug);
  if (!dashboard) notFound();

  return (
    <>
      <meta content="60" httpEquiv="refresh" />
      <PublicSurface data={dashboard} mode="tv" />
    </>
  );
}
