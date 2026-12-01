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
 * mission, and a white methodology disclaimer strip. Decorative mark sits
 * large on the right (~70% of band width); copy keeps extra right padding.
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
  const missionCopyClassName = "text-base leading-relaxed text-foreground sm:text-[1.05rem]";
  const disclaimerCopyClassName = "text-base leading-relaxed text-foreground sm:text-lg";

  return (
    <section
      className={cn(
        "relative overflow-hidden rounded-[1.75rem] bg-primary-container p-5 sm:p-6",
        className,
      )}
      data-testid="org-welcome-panel"
    >
      <div
        className="pointer-events-none absolute -bottom-[18%] -right-[8%] top-[-12%] w-[70%] opacity-35"
        aria-hidden
      >
        <Image
          src={WELCOME_GRAPHIC_SRC}
          alt=""
          fill
          className="object-contain object-right"
          sizes="(min-width: 1024px) 70vw, 70vw"
        />
      </div>

      <div className="relative z-10 grid max-w-3xl gap-3.5 pr-10 sm:pr-16 md:pr-24 lg:pr-28">
        <header className="flex min-w-0 flex-col items-start gap-2">
          <Logo className="h-8 w-auto sm:h-9" title="EcoSociaal" variant="green" />
          <h1 className="min-w-0 text-xl font-extrabold tracking-tight text-primary sm:text-2xl">
            Welkom op het <span className="text-primary-dim">{orgName}</span> impact dashboard
          </h1>
        </header>

        <ExpandableMarkdown className={missionCopyClassName} content={mission} maxLines={3} />

        <div className="rounded-[1.1rem] border border-primary/15 bg-card px-3.5 py-3 sm:px-4">
          <div className="flex items-start gap-2.5">
            <Icon
              name="info"
              className="mt-0.5 shrink-0 text-lg text-muted-foreground"
              aria-hidden
            />
            <div className="min-w-0 flex-1 space-y-1">
              <h2 className="text-base font-bold text-primary">Over de cijfers</h2>
              <SafeMarkdown className={disclaimerCopyClassName} content={disclaimer} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
