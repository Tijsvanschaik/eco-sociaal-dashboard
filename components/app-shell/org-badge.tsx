"use client";

import { useSidebar } from "@/components/app-shell/sidebar-context";
import { LevFooterMark } from "@/components/brand/logo";
import { OrgSwitcher } from "@/components/org-switcher";
import { cn } from "@/lib/utils";

type Org = { id: string; name: string; slug: string; logoUrl?: string | null };

type OrgBadgeProps = {
  org: Org;
  userDisplayName: string;
  /** Alle organisaties waar de user toegang toe heeft, voor wisselen. */
  switchableOrgs?: Org[];
  className?: string;
};

/**
 * Bovenin de sidebar. LEVgroep-logo (wordmark / mark bij inklappen),
 * gebruikersnaam en organisatienaam. Als de user bij meerdere orgs hoort
 * verschijnt daaronder de compacte OrgSwitcher.
 */
export function OrgBadge({ org, userDisplayName, switchableOrgs, className }: OrgBadgeProps) {
  const sidebar = useSidebar();
  const isCollapsed = sidebar?.isCollapsed ?? false;
  const showSwitcher = (switchableOrgs?.length ?? 0) > 1;

  return (
    <div
      className={cn(
        "flex flex-col items-center text-center pt-2 pb-2",
        isCollapsed && "md:pt-1 md:pb-0",
        className,
      )}
    >
      <div
        className={cn(
          "mb-4 flex items-center justify-center",
          isCollapsed ? "md:mb-0" : "w-full px-1",
        )}
      >
        <LevFooterMark
          variant={isCollapsed ? "mark" : "wordmark"}
          height={isCollapsed ? 36 : 40}
          className={cn(isCollapsed ? "h-9 w-9 object-contain" : "h-10 max-w-full")}
          priority
        />
      </div>
      <div className={cn(isCollapsed && "md:hidden")}>
        <h1 className="max-w-[12rem] truncate text-xl font-extrabold tracking-tight text-primary">
          {userDisplayName}
        </h1>
        <span className="mt-1 max-w-[12rem] truncate text-sm text-muted-foreground">
          {org.name}
        </span>
        {showSwitcher && (
          <div className="mt-3">
            <OrgSwitcher current={org} orgs={switchableOrgs ?? []} />
          </div>
        )}
      </div>
    </div>
  );
}
