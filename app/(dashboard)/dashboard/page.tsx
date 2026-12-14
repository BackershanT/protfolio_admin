import { Suspense } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { signOutAction } from "@/features/auth/application/auth-actions";
import { Button } from "@/shared/components/ui/button";
import { LoadingSection } from "@/shared/components/ui/loader";
import { createClient } from "@/utils/supabase/server";

const FEATURE_MODULES = [
  {
    name: "Projects",
    layer: "features/projects",
    summary: "Manage featured portfolio builds, case studies, and media assets.",
  },
  {
    name: "Experience",
    layer: "features/experience",
    summary: "Maintain career timeline entries, roles, and achievements.",
  },
  {
    name: "Skills",
    layer: "features/skills",
    summary: "Organize technical stacks, proficiencies, and tool categories.",
  },
  {
    name: "Messages",
    layer: "features/messages",
    summary: "Review and triage incoming portfolio contact submissions.",
  },
  {
    name: "Settings",
    layer: "features/settings",
    summary: "Configure profile metadata, availability, and site preferences.",
  },
  {
    name: "Authentication",
    layer: "features/auth",
    summary: "Protect admin sessions, credentials, and access boundaries.",
  },
] as const;

async function DashboardWorkspace() {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/");
  }

  return (
    <div className="min-h-dvh flex flex-col bg-surface text-foreground lg:flex-row">
      {/* Desktop Sidebar (>= 1024px) */}
      <aside
        aria-label="Primary navigation"
        className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col lg:justify-between border-r border-border bg-surface-elevated p-6"
      >
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <span className="text-base font-semibold tracking-tight">
              Portfolio Admin
            </span>
            <span className="rounded-md border border-border bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
              v0.1
            </span>
          </div>

          <nav className="flex flex-col gap-1">
            {FEATURE_MODULES.map((item, index) => (
              <a
                key={item.name}
                href={`#${item.name.toLowerCase()}`}
                className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  index === 0
                    ? "bg-secondary text-secondary-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                {item.name}
              </a>
            ))}
          </nav>
        </div>

        <div className="space-y-3 rounded-xl border border-border bg-surface p-4">
          <p className="truncate text-xs font-medium text-muted-foreground">
            {user.email ?? "Signed-in Admin"}
          </p>
          <form action={signOutAction}>
            <Button type="submit" variant="outlined" size="sm" fullWidth>
              Sign out
            </Button>
          </form>
        </div>
      </aside>

      {/* Main Content Area (Mobile, Tablet, Desktop) */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 border-b border-border bg-surface-elevated/95 backdrop-blur-sm">
          <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8 lg:py-4">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="truncate text-sm font-semibold tracking-tight sm:text-base">
                Portfolio Admin
              </span>
              <span className="hidden rounded-md border border-border bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground sm:inline-flex">
                Authenticated
              </span>
            </div>

            <nav
              aria-label="Tablet navigation"
              className="hidden md:flex lg:hidden items-center gap-1 overflow-x-auto"
            >
              {FEATURE_MODULES.map((item) => (
                <a
                  key={item.name}
                  href={`#${item.name.toLowerCase()}`}
                  className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-muted-foreground whitespace-nowrap transition-colors hover:bg-muted hover:text-foreground"
                >
                  {item.name}
                </a>
              ))}
            </nav>

            <div className="flex items-center gap-2">
              <span className="hidden max-w-44 truncate text-xs text-muted-foreground sm:inline lg:hidden">
                {user.email}
              </span>
              <form action={signOutAction} className="lg:hidden">
                <Button type="submit" variant="outlined" size="sm">
                  Sign out
                </Button>
              </form>
            </div>
          </div>
        </header>

        <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-6 sm:gap-8 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
          <section className="flex flex-col gap-4 rounded-2xl border border-border bg-surface-elevated p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between lg:p-8">
            <div className="max-w-2xl space-y-2">
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Admin Workspace
              </p>
              <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                Welcome back{user.email ? `, ${user.email}` : ""}
              </h1>
              <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                Manage your portfolio projects, experience, skills, messages, and
                site settings from this workspace.
              </p>
            </div>
          </section>

          <section aria-labelledby="modules-heading" className="space-y-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <h2
                id="modules-heading"
                className="text-lg font-semibold tracking-tight sm:text-xl"
              >
                Feature Modules
              </h2>
              <span className="text-xs text-muted-foreground sm:text-sm">
                6 Clean Architecture slices ready
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
              {FEATURE_MODULES.map((mod) => (
                <article
                  key={mod.name}
                  id={mod.name.toLowerCase()}
                  className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-surface-elevated p-5 transition-colors hover:border-foreground/20"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-base font-semibold tracking-tight">
                        {mod.name}
                      </h3>
                      <code className="rounded bg-muted px-2 py-0.5 font-mono text-[11px] text-muted-foreground">
                        {mod.layer}
                      </code>
                    </div>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {mod.summary}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 border-t border-border pt-2">
                    <Button variant="tertiary" size="sm">
                      Configure
                    </Button>
                    <Button variant="outlined" size="sm">
                      Open
                    </Button>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-dvh items-center justify-center p-4 sm:p-8">
          <div className="w-full max-w-md">
            <LoadingSection
              label="Loading your workspace..."
              description="Verifying your administrator session."
            />
          </div>
        </div>
      }
    >
      <DashboardWorkspace />
    </Suspense>
  );
}
