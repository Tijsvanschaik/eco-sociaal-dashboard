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
 * Compact Sahar-style welcome band: EcoSociaal wordmark + title, mission,
 * and a white methodology disclaimer strip. Decorative mark sits large on
 * the right (~70% of band width); text uses most of the band width.
 */
export function OrgWelcomePanel({
  className,
  description,
  impactDisclaimer,
  missionShort,
  orgName: _orgName,
}: OrgWelcomePanelProps) {
  const mission = resolveDashboardMission(description, missionShort);
  const disclaimer = resolveDashboardImpactDisclaimer(impactDisclaimer);
  const bodyCopyClassName = "text-base leading-relaxed text-foreground sm:text-[1.05rem]";

  return (
    <section
      className={cn(
        "relative overflow-hidden rounded-[1.75rem] border-2 border-primary/25 bg-primary-container p-5 sm:p-6",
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

      <Logo
        className="absolute right-5 top-5 z-20 h-9 w-auto sm:right-6 sm:top-6 sm:h-10"
        title="EcoSociaal"
        variant="green"
      />

      <div className="relative z-10 grid max-w-[min(100%,52rem)] gap-3.5 pr-6 sm:max-w-[min(100%,58rem)] sm:pr-10 md:max-w-[72%] md:pr-12 lg:max-w-[75%] lg:pr-16">
        <header className="flex min-w-0 flex-col items-start gap-2.5 pt-1 pr-24 sm:pr-28">
          <h1 className="min-w-0 text-2xl font-extrabold tracking-[-0.02em] text-primary sm:text-3xl md:text-[2.15rem]">
            Welkom op het EcoSociaal-dashboard.
          </h1>
        </header>

        <ExpandableMarkdown className={bodyCopyClassName} content={mission} maxLines={3} />

        <div className="rounded-[1.1rem] border-2 border-primary/25 bg-card px-3.5 py-3 sm:px-4">
          <div className="flex items-start gap-2.5">
            <Icon
              name="info"
              className="mt-0.5 shrink-0 text-lg text-muted-foreground"
              aria-hidden
            />
            <div className="min-w-0 flex-1 space-y-1">
              <h2 className="text-base font-bold text-primary">Over de cijfers</h2>
              <SafeMarkdown className={bodyCopyClassName} content={disclaimer} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
