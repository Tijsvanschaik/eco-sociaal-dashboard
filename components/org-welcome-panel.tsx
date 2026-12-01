"use client";

import Image from "next/image";

import { Logo } from "@/components/brand/logo";
import { ExpandableMarkdown } from "@/components/dashboard/expandable-markdown";
import { Icon } from "@/components/ui/icon";
import { SafeMarkdown } from "@/components/ui/safe-markdown";
import {
  resolveDashboardImpactDisclaimer,
  resolveDashboardMission,
} from "@/lib/copy/dashboard-welcome";
import { cn } from "@/lib/utils";

const WELCOME_GRAPHIC_SRC = "/graphics/hartvorm_groen-steun.png";

export type OrgWelcomeProfile = {
  description?: string | null;
  impactDisclaimer?: string | null;
  missionShort?: string | null;
  orgName: string;
};

export type OrgWelcomePanelProps = OrgWelcomeProfile & {
  className?: string;
};

/**
 * Shared intro block: Sahar-style top welcome band with ECO SOCIAAL logo,
 * mission, decorative graphic, and a white methodology disclaimer strip.
 * Used on the internal dashboard and public share/embed stack surfaces.
 */
export function OrgWelcomePanel({
  className,
  description,
  impactDisclaimer,
  missionShort,
  orgName,
}: OrgWelcomePanelProps) {
  const mission = resolveDashboardMission(description, missionShort);
  const disclaimer = resolveDashboardImpactDisclaimer(impactDisclaimer);
  const bodyCopyClassName = "text-sm leading-relaxed text-on-primary-container/80 sm:text-base";

  return (
    <section
      className={cn(
        "relative overflow-hidden rounded-[2rem] bg-primary-container p-6 shadow-[0_20px_40px_rgba(54,50,45,0.06)] sm:p-8",
        className,
      )}
      data-testid="org-welcome-panel"
    >
      <div className="relative z-10 grid gap-6">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(10rem,16rem)] lg:items-start lg:gap-10">
          <div className="min-w-0 space-y-4">
            <header className="flex min-w-0 flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-5">
              <Logo className="h-10 w-auto sm:h-12" title="EcoSociaal" variant="green" />
              <h1 className="min-w-0 flex-1 text-2xl font-extrabold tracking-tight text-primary sm:text-3xl">
                Welkom op het <span className="text-primary-dim">{orgName}</span> impact dashboard
              </h1>
            </header>

            <ExpandableMarkdown className={bodyCopyClassName} content={mission} maxLines={4} />
          </div>

          <div
            className="pointer-events-none relative mx-auto hidden h-36 w-full max-w-[14rem] lg:block lg:h-44 lg:justify-self-end"
            aria-hidden
          >
            <Image
              src={WELCOME_GRAPHIC_SRC}
              alt=""
              fill
              className="object-contain object-right opacity-70"
              sizes="224px"
            />
          </div>
        </div>

        <div className="rounded-[1.25rem] bg-card px-4 py-4 shadow-sm sm:px-5">
          <div className="flex items-start gap-2.5">
            <Icon
              name="info"
              className="mt-0.5 shrink-0 text-lg text-muted-foreground"
              aria-hidden
            />
            <div className="min-w-0 flex-1 space-y-1.5">
              <h2 className="text-sm font-bold text-foreground">Over de cijfers</h2>
              <SafeMarkdown className={bodyCopyClassName} content={disclaimer} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
