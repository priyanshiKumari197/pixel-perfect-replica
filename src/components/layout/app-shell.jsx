import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { PageSkeleton } from "@/components/shared/states";
import { useFinora } from "@/context/finora-store";
import { cn } from "@/lib/utils";
import { Logo } from "./logo";
import { SidebarContent } from "./sidebar";
import { Topbar } from "./topbar";

function SignedOut() {
  const { settings, patch } = useFinora();
  return (
    <main className="flex min-h-dvh items-center justify-center bg-sidebar p-6">
      <div className="w-full max-w-sm rounded-xl bg-card p-8">
        <Logo />
        <h1 className="mt-8 text-xl font-semibold">You're logged out</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          This is a demo, so no password is needed. Your saved changes are still in this browser.
        </p>
        <Button className="mt-6 h-11 w-full" onClick={() => patch({ signedIn: true })}>
          Continue as {settings.name}
        </Button>
      </div>
    </main>
  );
}

export function AppShell({ children }) {
  const { ready, signedIn, sidebarCollapsed } = useFinora();
  const [menuOpen, setMenuOpen] = useState(false);

  if (ready && !signedIn) return <SignedOut />;

  return (
    <div className="min-h-dvh">
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-30 hidden w-[76px] transition-[width] duration-200 md:block",
          !sidebarCollapsed && "lg:w-[250px]",
        )}
      >
        <SidebarContent />
      </aside>
      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent
          side="left"
          className="w-[280px] border-0 bg-sidebar p-0 [&>button]:top-6 [&>button]:text-sidebar-accent-foreground"
          aria-describedby={undefined}
        >
          <SheetTitle className="sr-only">Menu</SheetTitle>
          <SidebarContent variant="drawer" onNavigate={() => setMenuOpen(false)} />
        </SheetContent>
      </Sheet>
      <div
        className={cn(
          "flex min-h-dvh flex-col transition-[padding] duration-200 md:pl-[76px]",
          !sidebarCollapsed && "lg:pl-[250px]",
        )}
      >
        <Topbar onOpenMenu={() => setMenuOpen(true)} />
        <main className="mx-auto w-full max-w-[1440px] flex-1 p-4 md:p-6">
          {ready ? children : <PageSkeleton />}
        </main>
        <footer className="px-4 pb-6 text-xs text-muted-foreground md:px-6">
          Demo application. All customers, accounts and amounts are fictional. Data as of 29 Dec
          2026.
        </footer>
      </div>
    </div>
  );
}
