"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { Button } from "@/shared/components/ui/button";

export interface SidebarNavItem {
  label: string;
  href: string;
  icon: (props: { className?: string }) => ReactNode;
}

export interface SidebarProps {
  /** Server Action (or form action) invoked when clicking Sign out. */
  signOutAction: () => Promise<void> | void;
  /** Optional server-rendered slot displaying the signed-in admin identity. */
  userFooter?: ReactNode;
}

function DashboardIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect width="7" height="9" x="3" y="3" rx="1.5" />
      <rect width="7" height="5" x="14" y="3" rx="1.5" />
      <rect width="7" height="9" x="14" y="12" rx="1.5" />
      <rect width="7" height="5" x="3" y="16" rx="1.5" />
    </svg>
  );
}

function ProjectsIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" />
    </svg>
  );
}

function TestimonialsIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M10 11H6a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v6c0 2.5-1.5 4.5-4 5" />
      <path d="M19 11h-4a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v6c0 2.5-1.5 4.5-4 5" />
    </svg>
  );
}

function SkillsIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m12 3 2.5 5 5.5.8-4 3.9.9 5.5-4.9-2.6-4.9 2.6.9-5.5-4-3.9 5.5-.8Z" />
    </svg>
  );
}

function BlogIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
      <path d="M14 2v6h6" />
      <path d="M8 13h8" />
      <path d="M8 17h5" />
    </svg>
  );
}

function MessagesIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2Z" />
    </svg>
  );
}

function AboutMeIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="8" r="4" />
      <path d="M4 20a8 8 0 0 1 16 0" />
    </svg>
  );
}

function SignOutIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" x2="9" y1="12" y2="12" />
    </svg>
  );
}

function MenuIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <line x1="4" x2="20" y1="6" y2="6" />
      <line x1="4" x2="20" y1="12" y2="12" />
      <line x1="4" x2="20" y1="18" y2="18" />
    </svg>
  );
}

function CloseIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  );
}

function ChevronLeftIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m15 18-6-6 6-6" />
    </svg>
  );
}

export const SIDEBAR_NAV_ITEMS: readonly SidebarNavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: DashboardIcon },
  { label: "Projects", href: "/projects", icon: ProjectsIcon },
  { label: "Testimonials", href: "/testimonials", icon: TestimonialsIcon },
  { label: "Skills", href: "/skills", icon: SkillsIcon },
  { label: "Blog", href: "/blog", icon: BlogIcon },
  { label: "Messages", href: "/messages", icon: MessagesIcon },
  { label: "About Me", href: "/about", icon: AboutMeIcon },
];

function SignOutSubmitButton({ compact = false }: { compact?: boolean }) {
  const { pending } = useFormStatus();

  return (
    <Button
      type="submit"
      variant="outlined"
      size="sm"
      fullWidth={!compact}
      isLoading={pending}
      aria-label={compact ? "Sign out" : undefined}
      title={compact ? "Sign out" : undefined}
      className={
        compact
          ? "h-10 w-10 px-0 hover:border-destructive/40 hover:bg-destructive/10 hover:text-destructive"
          : "justify-start gap-2.5 hover:border-destructive/40 hover:bg-destructive/10 hover:text-destructive"
      }
    >
      {!pending ? <SignOutIcon /> : null}
      {!compact ? <span>{pending ? "Signing out..." : "Sign out"}</span> : null}
    </Button>
  );
}

function isRouteActive(pathname: string, href: string): boolean {
  if (href === "/dashboard") {
    return pathname === "/dashboard";
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

/**
 * Adaptive admin sidebar supporting:
 * - Mobile (`< 768px`): sticky top header + slide-over drawer with backdrop and Escape-key close
 * - Tablet (`768px–1023px`): compact icon rail with drawer expansion
 * - Desktop (`>= 1024px`): sticky collapsible full sidebar (`w-64` <-> `w-[76px]`)
 */
export function Sidebar({ signOutAction, userFooter }: SidebarProps) {
  const pathname = usePathname() ?? "";
  const [mobileOpen, setMobileOpen] = useState(false);
  const [desktopCollapsed, setDesktopCollapsed] = useState(false);

  useEffect(() => {
    if (!mobileOpen) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMobileOpen(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileOpen]);

  function renderNavLinks({
    compact = false,
    onNavigate,
  }: {
    compact?: boolean;
    onNavigate?: () => void;
  }) {
    return (
      <nav aria-label="Main navigation" className="flex flex-col gap-1">
        {SIDEBAR_NAV_ITEMS.map((item) => {
          const active = isRouteActive(pathname, item.href);
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              title={compact ? item.label : undefined}
              className={`group relative flex min-h-11 items-center rounded-xl text-sm font-medium touch-manipulation transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background ${
                compact ? "justify-center px-2" : "gap-3 px-3"
              } ${
                active
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <Icon
                className={`h-5 w-5 shrink-0 transition-transform duration-150 ${
                  active ? "" : "group-hover:scale-105"
                }`}
              />
              {compact ? (
                <span className="sr-only">{item.label}</span>
              ) : (
                <span className="truncate">{item.label}</span>
              )}
            </Link>
          );
        })}
      </nav>
    );
  }

  return (
    <>
      {/* Mobile Top Bar (< 768px) */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border bg-surface-elevated/95 px-4 backdrop-blur-sm md:hidden">
        <Link
          href="/dashboard"
          className="flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-lg"
        >
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-xs font-semibold text-primary-foreground">
            PA
          </span>
          <span className="text-sm font-semibold tracking-tight text-foreground">
            Portfolio Admin
          </span>
        </Link>

        <button
          type="button"
          aria-label="Open navigation menu"
          aria-expanded={mobileOpen}
          aria-controls="mobile-sidebar-drawer"
          onClick={() => setMobileOpen(true)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-transparent text-foreground touch-manipulation transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <MenuIcon />
        </button>
      </header>

      {/* Mobile & Tablet Slide-Over Drawer */}
      {mobileOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            aria-hidden="true"
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
          />

          <aside
            id="mobile-sidebar-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Navigation drawer"
            className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col justify-between border-r border-border bg-surface-elevated p-5 shadow-xl"
          >
            <div className="space-y-6 overflow-y-auto">
              <div className="flex items-center justify-between gap-2">
                <Link
                  href="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2.5"
                >
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-xs font-semibold text-primary-foreground">
                    PA
                  </span>
                  <span className="text-base font-semibold tracking-tight text-foreground">
                    Portfolio Admin
                  </span>
                </Link>

                <button
                  type="button"
                  aria-label="Close navigation menu"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <CloseIcon />
                </button>
              </div>

              {renderNavLinks({ onNavigate: () => setMobileOpen(false) })}
            </div>

            <div className="space-y-3 border-t border-border pt-4">
              {userFooter ? (
                <div className="px-1 text-xs text-muted-foreground">
                  {userFooter}
                </div>
              ) : null}
              <form action={signOutAction}>
                <SignOutSubmitButton />
              </form>
            </div>
          </aside>
        </div>
      ) : null}

      {/* Tablet Compact Icon Rail (768px to 1023px) */}
      <aside
        aria-label="Tablet sidebar navigation"
        className="hidden md:sticky md:top-0 md:flex md:h-dvh md:w-[74px] md:shrink-0 md:flex-col md:items-center md:justify-between md:border-r md:border-border md:bg-surface-elevated md:px-3 md:py-5 lg:hidden"
      >
        <div className="flex w-full flex-col items-center gap-5 overflow-y-auto">
          <button
            type="button"
            aria-label="Expand sidebar menu"
            title="Expand menu"
            onClick={() => setMobileOpen(true)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            PA
          </button>

          <div className="w-full">{renderNavLinks({ compact: true })}</div>
        </div>

        <form action={signOutAction} className="pt-4">
          <SignOutSubmitButton compact />
        </form>
      </aside>

      {/* Desktop Persistent Collapsible Sidebar (>= 1024px) */}
      <aside
        aria-label="Desktop sidebar navigation"
        className={`hidden lg:sticky lg:top-0 lg:flex lg:h-dvh lg:shrink-0 lg:flex-col lg:justify-between lg:border-r lg:border-border lg:bg-surface-elevated lg:transition-[width] lg:duration-200 ${
          desktopCollapsed ? "lg:w-[76px] lg:px-3 lg:py-5" : "lg:w-64 lg:p-5"
        }`}
      >
        <div className="space-y-6 overflow-y-auto">
          <div
            className={`flex items-center ${
              desktopCollapsed ? "justify-center" : "justify-between gap-2"
            }`}
          >
            {!desktopCollapsed ? (
              <Link
                href="/dashboard"
                className="flex min-w-0 items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-xs font-semibold text-primary-foreground">
                  PA
                </span>
                <span className="truncate text-base font-semibold tracking-tight text-foreground">
                  Portfolio Admin
                </span>
              </Link>
            ) : null}

            <button
              type="button"
              aria-label={desktopCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              aria-expanded={!desktopCollapsed}
              title={desktopCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              onClick={() => setDesktopCollapsed((prev) => !prev)}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border bg-surface text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <ChevronLeftIcon
                className={`h-4 w-4 transition-transform duration-200 ${
                  desktopCollapsed ? "rotate-180" : ""
                }`}
              />
            </button>
          </div>

          {!desktopCollapsed ? (
            <p className="px-3 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
              Workspace
            </p>
          ) : null}

          {renderNavLinks({ compact: desktopCollapsed })}
        </div>

        <div
          className={`border-t border-border pt-4 ${
            desktopCollapsed ? "flex justify-center" : "space-y-3"
          }`}
        >
          {!desktopCollapsed && userFooter ? (
            <div className="rounded-xl border border-border bg-surface px-3 py-2.5 text-xs text-muted-foreground">
              {userFooter}
            </div>
          ) : null}
          <form action={signOutAction}>
            <SignOutSubmitButton compact={desktopCollapsed} />
          </form>
        </div>
      </aside>
    </>
  );
}
