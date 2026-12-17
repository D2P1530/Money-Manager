import { useEffect } from "react";
import { NavLink, useLocation } from "react-router";
import {
  ArrowLeftRight,
  ChartLine,
  LayoutDashboard,
  Repeat,
  Settings,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { prefetchAllRoutes, prefetchRoute } from "@/lib/prefetch";
import { useFinanceData } from "@/data/use-finance-data";

const requestIdlePolyfill: typeof window.requestIdleCallback =
  typeof window !== "undefined" && window.requestIdleCallback
    ? window.requestIdleCallback.bind(window)
    : (callback) =>
        setTimeout(
          () => callback({ didTimeout: false, timeRemaining: () => 0 }),
          200
        ) as unknown as number;

const cancelIdlePolyfill: typeof window.cancelIdleCallback =
  typeof window !== "undefined" && window.cancelIdleCallback
    ? window.cancelIdleCallback.bind(window)
    : (handle) => clearTimeout(handle);

const navItems = [
  { label: "Tableau de bord", to: "/dashboard", icon: LayoutDashboard },
  { label: "Transactions", to: "/transactions", icon: ArrowLeftRight },
  { label: "Paiements récurrents", to: "/subscriptions", icon: Repeat },
  { label: "Analyses", to: "/analytics", icon: ChartLine },
  { label: "Paramètres", to: "/settings", icon: Settings },
];

const shortLabels: Record<string, string> = {
  "/dashboard": "Tableau",
  "/transactions": "Transactions",
  "/subscriptions": "Récurrents",
  "/analytics": "Analyses",
  "/settings": "Paramètres",
};

export function AppLayout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const { loadError } = useFinanceData();

  useEffect(() => {
    const id = requestIdlePolyfill(prefetchAllRoutes);
    return () => cancelIdlePolyfill(id);
  }, []);

  const pageTitle =
    navItems.find((item) => location.pathname.startsWith(item.to))?.label ?? "Journal";
  const today = new Intl.DateTimeFormat("fr-CH", { dateStyle: "long" }).format(new Date());

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[230px_1fr]">
      <aside aria-label="Journal financier" className="hidden border-r border-line bg-sunken lg:flex lg:flex-col">
        <div className="sticky top-0 flex h-screen flex-col px-4 py-6">
          <div className="px-3">
            <p className="text-[15px] font-semibold tracking-tight text-ink">Journal financier</p>
            <p className="font-mono text-[11px] text-ink-faint">privé · local · fr-CH</p>
          </div>
          <nav aria-label="Navigation principale" className="mt-8 flex-1">
            <ul className="space-y-0.5">
              {navItems.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    onMouseEnter={() => prefetchRoute(item.to)}
                    onFocus={() => prefetchRoute(item.to)}
                    className={({ isActive }) =>
                      cn(
                        "flex items-center gap-2.5 rounded-sm border px-3 py-2 text-sm transition-colors duration-150",
                        "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-accent",
                        isActive
                          ? "border-line bg-surface font-medium text-ink"
                          : "border-transparent text-ink-soft hover:bg-surface/60 hover:text-ink"
                      )
                    }
                  >
                    <item.icon className="h-4 w-4 shrink-0 text-ink-faint" aria-hidden />
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </aside>

      <div className="flex min-h-screen flex-col">
        <header className="border-b border-line bg-surface">
          <div className="flex items-center justify-between px-4 py-4 lg:px-8">
            <div>
              <p className="text-[13px] font-semibold tracking-tight text-ink lg:hidden">
                Journal financier
              </p>
              <h1 className="text-lg font-semibold tracking-tight text-ink">{pageTitle}</h1>
            </div>
            <p className="hidden font-mono text-xs text-ink-faint sm:block">{today}</p>
          </div>
        </header>
        {loadError && (
          <p
            role="alert"
            className="border-b border-line bg-negative/10 px-4 py-2.5 text-[13px] text-negative lg:px-8"
          >
            {loadError}
          </p>
        )}
        <main className="flex-1 overflow-x-clip px-4 py-6 pb-28 lg:px-8 lg:pb-8">{children}</main>
      </div>

      <nav
        aria-label="Navigation mobile"
        className="fixed inset-x-0 bottom-0 z-sticky border-t border-line bg-surface lg:hidden"
      >
        <ul className="flex pb-safe">
          {navItems.map((item) => (
            <li key={item.to} className="flex-1">
              <NavLink
                to={item.to}
                onMouseEnter={() => prefetchRoute(item.to)}
                onFocus={() => prefetchRoute(item.to)}
                className={({ isActive }) =>
                  cn(
                    "flex flex-col items-center gap-1 px-1 pb-2.5 pt-2 text-[10px] font-medium transition-colors duration-150",
                    isActive ? "text-ink" : "text-ink-faint"
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <item.icon
                      className={cn("h-5 w-5", isActive ? "text-accent" : "text-ink-faint")}
                      aria-hidden
                    />
                    {shortLabels[item.to]}
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
