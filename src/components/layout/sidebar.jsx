import { useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  ArrowLeftRight,
  ChartNoAxesCombined,
  CreditCard,
  HandCoins,
  LayoutDashboard,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  Users,
  WalletCards,
} from "lucide-react";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { useFinora } from "@/context/finora-store";
import { cn } from "@/lib/utils";
import { Logo } from "./logo";

export const NAVIGATION = [
  { label: "Dashboard", to: "/", icon: LayoutDashboard },
  { label: "Customers", to: "/customers", icon: Users },
  { label: "Accounts", to: "/accounts", icon: WalletCards },
  { label: "Transactions", to: "/transactions", icon: ArrowLeftRight },
  { label: "Loans", to: "/loans", icon: HandCoins },
  { label: "Payments", to: "/payments", icon: CreditCard },
  { label: "Analytics", to: "/analytics", icon: ChartNoAxesCombined },
  { label: "Settings", to: "/settings", icon: Settings },
];

const itemClass =
  "flex h-11 w-full cursor-pointer items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring";
const idleClass =
  "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground";

// variant "rail" follows the screen width; "drawer" is the phone menu and always shows labels.
export function SidebarContent({ variant = "rail", onNavigate }) {
  const { t, sidebarCollapsed, patch } = useFinora();
  const [confirming, setConfirming] = useState(false);
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const isRail = variant === "rail";
  const labelClass = isRail ? cn("hidden", !sidebarCollapsed && "lg:inline") : "";
  const CollapseIcon = sidebarCollapsed ? PanelLeftOpen : PanelLeftClose;

  return (
    <div className="flex h-full flex-col bg-sidebar text-sidebar-foreground">
      <div className="flex h-[72px] shrink-0 items-center border-b border-sidebar-border px-5">
        <Logo wordmarkClassName={cn("text-sidebar-accent-foreground", labelClass)} />
      </div>
      <nav aria-label="Main" className="flex-1 space-y-1 overflow-y-auto p-4">
        {NAVIGATION.map(({ label, to, icon: Icon }) => {
          const isActive = to === "/" ? pathname === "/" : pathname.startsWith(to);
          return (
            <Link
              key={to}
              to={to}
              onClick={onNavigate}
              title={t(label)}
              aria-label={t(label)}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                itemClass,
                isActive ? "bg-sidebar-primary text-sidebar-primary-foreground" : idleClass,
              )}
            >
              <Icon className="size-5 shrink-0" />
              <span className={labelClass}>{t(label)}</span>
            </Link>
          );
        })}
      </nav>
      <div className="space-y-1 border-t border-sidebar-border p-4">
        {isRail && (
          <button
            type="button"
            className={cn(itemClass, idleClass, "hidden lg:flex")}
            onClick={() => patch({ sidebarCollapsed: !sidebarCollapsed })}
            aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            <CollapseIcon className="size-5 shrink-0" />
            <span className={labelClass}>Collapse</span>
          </button>
        )}
        <button
          type="button"
          className={cn(itemClass, idleClass)}
          onClick={() => setConfirming(true)}
          aria-label={t("Log out")}
          title={t("Log out")}
        >
          <LogOut className="size-5 shrink-0" />
          <span className={labelClass}>{t("Log out")}</span>
        </button>
      </div>
      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title="Log out of the demo?"
        description="Your demo changes stay saved in this browser."
        confirmLabel="Log out"
        onConfirm={() => patch({ signedIn: false })}
      />
    </div>
  );
}
