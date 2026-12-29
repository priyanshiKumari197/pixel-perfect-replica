import { useState } from "react";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { ChevronDown, ChevronRight, LogOut, Menu, Moon, Settings, Sun } from "lucide-react";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useFinora } from "@/context/finora-store";
import { initials } from "@/lib/format";
import { DateRangePicker } from "./date-range-picker";
import { GlobalSearch } from "./global-search";
import { NotificationsPanel } from "./notifications-panel";
import { NAVIGATION } from "./sidebar";

const WITHOUT_DATES = ["/accounts", "/settings"];

function ProfileMenu() {
  const { settings, updateSettings, patch, t } = useFinora();
  const navigate = useNavigate();
  const [confirming, setConfirming] = useState(false);
  const isDark = settings.theme === "dark";
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-11 gap-2 px-1.5" aria-label="Profile menu">
            <Avatar className="size-8">
              <AvatarFallback className="bg-primary/12 text-xs font-semibold text-primary-text">
                {initials(settings.name)}
              </AvatarFallback>
            </Avatar>
            <span className="hidden max-w-28 truncate 2xl:inline">{settings.name}</span>
            <ChevronDown className="hidden text-muted-foreground sm:block" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-60">
          <DropdownMenuLabel className="font-normal">
            <p className="truncate font-semibold">{settings.name}</p>
            <p className="truncate text-xs text-muted-foreground">{settings.email}</p>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={() => navigate({ to: "/settings" })}>
            <Settings /> {t("Settings")}
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => updateSettings({ theme: isDark ? "light" : "dark" })}>
            {isDark ? <Sun /> : <Moon />} {isDark ? "Light theme" : "Dark theme"}
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={() => setConfirming(true)}>
            <LogOut /> {t("Log out")}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title="Log out of the demo?"
        description="Your demo changes stay saved in this browser."
        confirmLabel="Log out"
        onConfirm={() => patch({ signedIn: false })}
      />
    </>
  );
}

export function Topbar({ onOpenMenu }) {
  const { t } = useFinora();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const section = NAVIGATION.find(({ to }) =>
    to === "/" ? pathname === "/" : pathname.startsWith(to),
  );
  const isProfile = /^\/customers\/.+/.test(pathname);
  const title = t(isProfile ? "Customer profile" : (section?.label ?? "Home"));

  return (
    <header className="sticky top-0 z-20 flex h-[72px] items-center gap-2 border-b bg-card px-4 md:px-6">
      <Button
        variant="ghost"
        size="icon-lg"
        className="-ml-2 md:hidden"
        onClick={onOpenMenu}
        aria-label="Open menu"
      >
        <Menu className="size-5!" />
      </Button>
      <div className="mr-auto min-w-0">
        <p className="truncate text-base font-semibold">{title}</p>
        <nav
          aria-label="Breadcrumb"
          className="hidden items-center gap-1 text-xs text-muted-foreground sm:flex"
        >
          <Link to="/" className="hover:text-foreground">
            {t("Home")}
          </Link>
          {isProfile && (
            <>
              <ChevronRight className="size-3" />
              <Link to="/customers" className="hover:text-foreground">
                {t("Customers")}
              </Link>
            </>
          )}
          <ChevronRight className="size-3" />
          <span aria-current="page">{title}</span>
        </nav>
      </div>
      <GlobalSearch />
      {!WITHOUT_DATES.includes(pathname) && !isProfile && (
        <div className="hidden xl:block">
          <DateRangePicker />
        </div>
      )}
      <NotificationsPanel />
      <ProfileMenu />
    </header>
  );
}
