import { PublicSurface } from "@/components/public/public-surface";
import { getPublicDashboardBySlug } from "@/lib/public-dashboard";
import { createAnonClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";

type Params = Promise<{ slug: string }>;

export const revalidate = 60;

export default async function PublicShareLinkPage({ params }: { params: Params }) {
  const { slug } = await params;
  const supabase = createAnonClient();
  const dashboard = await getPublicDashboardBySlug(supabase, slug);
  if (!dashboard) notFound();

  return <PublicSurface data={dashboard} mode="share" />;
}
