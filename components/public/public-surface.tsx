import type { ReactNode } from "react";

import { LevContentFooter } from "@/components/brand/lev-content-footer";
import { OrgWelcomePanel } from "@/components/org-welcome-panel";
import { KioskSlideshow } from "@/components/public/kiosk-slideshow";
import { type KioskSlide, KioskStack } from "@/components/public/kiosk-stack";
import { ProgressSlide } from "@/components/public/progress-slide";
import { RecentRegistrationFeaturedPanel } from "@/components/public/recent-registration-featured-panel";
import { RecentRegistrationsSlide } from "@/components/public/recent-registrations-slide";
import { TotalImpactSlide } from "@/components/public/total-impact-slide";
import { ALL_PUBLIC_SLIDES, type PublicSlideId } from "@/lib/embed/query-schema";
import type { PublicDashboardData } from "@/lib/public-dashboard";
import { cn } from "@/lib/utils";

export type PublicSurfaceMode = "tv" | "embed-stack" | "embed-rotate" | "share";

export type PublicSurfaceProps = {
  data: PublicDashboardData;
  intervalMs?: number;
  mode: PublicSurfaceMode;
  /** Subset/volgorde van slides (default = alle drie; TV slaat voortgang over). */
  slideOrder?: PublicSlideId[];
  /** Optional team drill-down base (sandbox/dashboard); enables row hover links. */
  teamLinkBase?: string;
};

/** TV carousel: impact + recente registraties only (no voortgang chart). */
const TV_DEFAULT_SLIDES: PublicSlideId[] = ["1", "3"];

const MAX_KIOSK_RECENT_SLIDES = 3;

function wrapTv(node: ReactNode, mode: PublicSurfaceMode) {
  if (mode !== "tv") return node;
  return (
    <div className="flex h-full min-h-0 w-full min-w-0 flex-1 flex-col justify-stretch">{node}</div>
  );
}

function buildKioskSlides({
  data,
  mode,
  order,
  slideMap,
  expandRecentIntoSeparateSlides,
}: {
  data: PublicDashboardData;
  mode: PublicSurfaceMode;
  order: PublicSlideId[];
  slideMap: Record<PublicSlideId, ReactNode>;
  expandRecentIntoSeparateSlides: boolean;
}): KioskSlide[] {
  const slides: KioskSlide[] = [];

  for (const id of order) {
    if (id === "3" && expandRecentIntoSeparateSlides) {
      const regs = data.recentRegistrations.slice(0, MAX_KIOSK_RECENT_SLIDES);
      if (regs.length === 0) {
        slides.push({
          id: "slide-3-empty",
          node: wrapTv(slideMap["3"], mode),
        });
      } else {
        regs.forEach((registration, index) => {
          slides.push({
            id: `slide-3-${registration.id}`,
            node: wrapTv(
              <RecentRegistrationFeaturedPanel
                index={index}
                registration={registration}
                totalRecent={regs.length}
              />,
              mode,
            ),
          });
        });
      }
      continue;
    }

    slides.push({
      id: `slide-${id}`,
      node: wrapTv(slideMap[id], mode),
    });
  }

  return slides;
}

function defaultSlideOrder(mode: PublicSurfaceMode): PublicSlideId[] {
  return mode === "tv" ? [...TV_DEFAULT_SLIDES] : [...ALL_PUBLIC_SLIDES];
}

/**
 * Centrale renderer voor publieke surfaces. Bouwt eenmaal de slide-set en
 * kiest dan een shell (slideshow op TV, stack op share/embed) op basis van de
 * mode. Op smalle viewports valt elke modus terug op stack zodat mobiel
 * scrollbaar blijft (1-screen-no-scroll geldt alleen op `lg+`).
 *
 * Op TV en `embed-rotate` wordt logische slide `3` (recente registraties)
 * uitgesplitst tot max. drie aparte kiosk-slides (3–5), elk met één hero-
 * registratie — geen geneste carousel.
 *
 * TV slaat standaard slide `2` (voortgang) over; embed kan die via `screens=`
 * nog steeds tonen.
 */
export function PublicSurface({
  data,
  intervalMs,
  mode,
  slideOrder,
  teamLinkBase,
}: PublicSurfaceProps) {
  const order = slideOrder?.length ? slideOrder : defaultSlideOrder(mode);
  const periodLabel = "alle data";
  const expandRecent = mode === "tv" || mode === "embed-rotate";

  const slideMap: Record<PublicSlideId, ReactNode> = {
    "1": (
      <TotalImpactSlide
        isTv={expandRecent}
        periodLabel={periodLabel}
        snapshot={data.snapshot}
        teamLinkBase={teamLinkBase}
      />
    ),
    "2": (
      <ProgressSlide
        isKioskFullscreen={expandRecent}
        periodLabel={periodLabel}
        snapshot={data.snapshot}
        timeseries={data.timeseries}
      />
    ),
    "3": <RecentRegistrationsSlide registrations={data.recentRegistrations} />,
  };

  const slides = buildKioskSlides({
    data,
    mode,
    order,
    slideMap,
    expandRecentIntoSeparateSlides: expandRecent,
  });

  const showRotation = expandRecent;
  const showWelcome = mode === "share" || mode === "embed-stack";
  const showOrgFooter = mode === "share";

  return (
    <main
      className={cn(
        "flex w-full min-w-0 flex-col bg-[color-mix(in_srgb,var(--card)_92%,var(--background)_8%)]",
        // TV vult de locked kiosk-shell; share/embed-stack laten content groeien.
        mode === "tv"
          ? "h-full min-h-0 overflow-hidden px-3 py-2.5 sm:px-4 sm:py-3 lg:px-5 lg:py-3 xl:px-8 xl:py-4 2xl:px-12 2xl:py-5"
          : "px-4 py-6 sm:px-6 sm:py-8",
      )}
      data-mode={mode}
      data-testid="public-surface"
    >
      {showWelcome ? <OrgWelcomePanel className="mb-8" {...data.orgWelcome} /> : null}

      {showRotation ? (
        <>
          {/* Slideshow op desktop (lg+); stack op smal scherm. */}
          <div className="hidden min-h-0 flex-1 flex-col lg:flex">
            <KioskSlideshow interactive intervalMs={intervalMs} slides={slides} />
          </div>
          <div className="flex flex-col lg:hidden">
            <KioskStack slides={slides} />
          </div>
        </>
      ) : (
        <KioskStack slides={slides} />
      )}

      {showOrgFooter ? <LevContentFooter className="mx-0 mb-0 mt-8 sm:mx-0 md:mx-0" /> : null}
    </main>
  );
}
