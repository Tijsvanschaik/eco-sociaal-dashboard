import type { ReactNode } from "react";

import { Icon } from "@/components/ui/icon";
import { panelShellClassName } from "@/lib/ui/panel-shell";
import { cn } from "@/lib/utils";

type Tone = "primary" | "tertiary" | "neutral";

export type DashboardPanelProps = {
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  contentClassName?: string;
  description?: ReactNode;
  icon?: string;
  iconTone?: Tone;
  id?: string;
  title: ReactNode;
};

/**
 * Large content panel: white + thin green border (LEV feel).
 * Mint/lavender stays on tiles and icon badges, not the outer shell.
 */
export function DashboardPanel({
  action,
  children,
  className,
  contentClassName,
  description,
  icon,
  iconTone = "primary",
  id,
  title,
}: DashboardPanelProps) {
  const iconToneClass =
    iconTone === "tertiary"
      ? "bg-tertiary-container text-tertiary"
      : iconTone === "neutral"
        ? "bg-surface-container-high text-foreground"
        : "bg-primary-container text-primary";

  return (
    <section id={id} className={cn(panelShellClassName, className)}>
      <header
        className={cn("flex gap-3", action ? "flex-col sm:flex-row sm:items-start" : "items-start")}
      >
        <div className="flex min-w-0 flex-1 items-start gap-3">
          {icon ? (
            <span
              className={cn(
                "flex h-11 w-11 shrink-0 items-center justify-center rounded-full",
                iconToneClass,
              )}
            >
              <Icon name={icon} filled />
            </span>
          ) : null}
          <div className="min-w-0 flex-1">
            <h3 className="text-xl font-extrabold tracking-[-0.02em] text-foreground sm:text-[1.35rem]">
              {title}
            </h3>
            {description ? (
              <p className="mt-0.5 text-xs font-medium text-muted-foreground">{description}</p>
            ) : null}
          </div>
        </div>
        {action ? <div className="w-full shrink-0 sm:ml-auto sm:w-auto">{action}</div> : null}
      </header>
      <div className={cn("mt-5", contentClassName)}>{children}</div>
    </section>
  );
}
