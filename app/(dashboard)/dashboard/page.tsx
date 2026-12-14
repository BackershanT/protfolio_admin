import { Suspense } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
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
    <div className="flex flex-1 flex-col">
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

      <main className="mx-auto flex w-full max-w-5xl flex-1 items-center justify-center px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        <EmptyState
          size="lg"
          title="Your admin workspace is empty"
          description="You are signed in as admin. Select a section from the sidebar when you are ready to manage your portfolio."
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
        <div className="flex flex-1 items-center justify-center p-4 sm:p-8">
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
