"use client";

import Image from "next/image";

import { ExpandableMarkdown } from "@/components/dashboard/expandable-markdown";
import { Icon } from "@/components/ui/icon";
import { SafeMarkdown } from "@/components/ui/safe-markdown";
import {
  resolveDashboardImpactDisclaimer,
  resolveDashboardMission,
} from "@/lib/copy/dashboard-welcome";
import { cn } from "@/lib/utils";

const LEAF_MARK_SRC = "/brand/svg/ecosociaal_beeldmerk_cirkel_licht.svg";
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
 * Shared intro block: Sahar-style top welcome band with leaf mark, mission,
 * decorative graphic, and a white methodology disclaimer strip.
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
  const bodyCopyClassName = "text-sm leading-relaxed text-muted-foreground sm:text-base";

  return (
    <section
      className={cn(
        "relative overflow-hidden rounded-[2rem] bg-primary-container p-6 shadow-[0_20px_40px_rgba(54,50,45,0.04)] sm:p-8",
        className,
      )}
      data-testid="org-welcome-panel"
    >
      <div className="relative z-10 grid gap-6">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(10rem,16rem)] lg:items-start lg:gap-10">
          <div className="min-w-0 space-y-4">
            <header className="flex min-w-0 items-start gap-3">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-card shadow-sm">
                {/* Pack SVG — plain img avoids next/image SVG restrictions. */}
                <img
                  src={LEAF_MARK_SRC}
                  alt=""
                  width={48}
                  height={48}
                  className="h-full w-full object-cover"
                  aria-hidden
                />
              </span>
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
