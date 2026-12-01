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
 * Compact Sahar-style welcome band: stacked ECO SOCIAAL logo + title,
 * mission, and a white methodology disclaimer strip.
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
  const bodyCopyClassName =
    "text-sm leading-relaxed text-on-primary-container/80 sm:text-[0.95rem]";

  return (
    <section
      className={cn(
        "relative overflow-hidden rounded-[1.75rem] bg-primary-container p-5 shadow-[0_16px_32px_rgba(54,50,45,0.05)] sm:p-6",
        className,
      )}
      data-testid="org-welcome-panel"
    >
      <div
        className="pointer-events-none absolute -right-6 -top-8 hidden h-32 w-32 opacity-35 sm:block"
        aria-hidden
      >
        <Image
          src={WELCOME_GRAPHIC_SRC}
          alt=""
          fill
          className="object-contain object-right"
          sizes="128px"
        />
      </div>

      <div className="relative z-10 grid gap-3.5">
        <header className="flex min-w-0 flex-col items-start gap-2">
          <Logo className="h-8 w-auto sm:h-9" title="EcoSociaal" variant="green" />
          <h1 className="min-w-0 text-xl font-extrabold tracking-tight text-primary sm:text-2xl">
            Welkom op het <span className="text-primary-dim">{orgName}</span> impact dashboard
          </h1>
        </header>

        <ExpandableMarkdown className={bodyCopyClassName} content={mission} maxLines={3} />

        <div className="rounded-[1.1rem] bg-card px-3.5 py-3 shadow-sm sm:px-4">
          <div className="flex items-start gap-2.5">
            <Icon
              name="info"
              className="mt-0.5 shrink-0 text-base text-muted-foreground"
              aria-hidden
            />
            <div className="min-w-0 flex-1 space-y-1">
              <h2 className="text-sm font-bold text-foreground">Over de cijfers</h2>
              <SafeMarkdown className={bodyCopyClassName} content={disclaimer} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
