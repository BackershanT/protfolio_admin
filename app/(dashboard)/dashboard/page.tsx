import { Suspense } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { signOutAction } from "@/features/auth/application/auth-actions";
import { Button } from "@/shared/components/ui/button";
import { EmptyState } from "@/shared/components/ui/empty-state";
import { LoadingSection } from "@/shared/components/ui/loader";
import { Notification } from "@/shared/components/ui/notification";
import { createClient } from "@/utils/supabase/server";

interface DashboardWorkspaceProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

async function DashboardWorkspace({ searchParams }: DashboardWorkspaceProps) {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/");
  }

  const resolvedParams = await searchParams;
  const showLoginNotification = resolvedParams.login === "success";

  return (
    <div className="min-h-dvh flex flex-col bg-surface text-foreground">
      {showLoginNotification ? (
        <Notification
          variant="success"
          title="Logged in as admin"
          description={
            user.email
              ? `Signed in as ${user.email}`
              : "Administrator session is active."
          }
          clearQueryParam="login"
        />
      ) : null}

      <header className="sticky top-0 z-20 border-b border-border bg-surface-elevated/95 backdrop-blur-sm">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8 lg:py-4">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-xs font-semibold text-primary-foreground">
              PA
            </span>
            <span className="truncate text-sm font-semibold tracking-tight sm:text-base">
              Portfolio Admin
            </span>
            <span className="hidden rounded-md border border-border bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground sm:inline-flex">
              Admin
            </span>
          </div>

          <div className="flex items-center gap-3">
            {user.email ? (
              <span className="hidden max-w-56 truncate text-xs text-muted-foreground sm:inline">
                {user.email}
              </span>
            ) : null}
            <form action={signOutAction}>
              <Button type="submit" variant="outlined" size="sm">
                Sign out
              </Button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 items-center justify-center px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        <EmptyState
          size="lg"
          title="Your admin workspace is empty"
          description="You are signed in as admin. Portfolio content modules will appear here as you add them."
        />
      </main>
    </div>
  );
}

export default function DashboardPage({
  searchParams,
}: PageProps<"/dashboard">) {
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
      <DashboardWorkspace searchParams={searchParams} />
    </Suspense>
  );
}
