import { Suspense, type ReactNode } from "react";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { signOutAction } from "@/features/auth/application/auth-actions";
import { Sidebar } from "@/shared/components/layout/sidebar";
import { createClient } from "@/utils/supabase/server";

async function SidebarUserEmail() {
  await io();
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <div className="space-y-0.5">
      <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
        Signed in as
      </p>
      <p className="truncate text-xs font-medium text-foreground">
        {user?.email ?? "Admin"}
      </p>
    </div>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className="min-h-dvh flex flex-col bg-surface text-foreground md:flex-row">
      <Sidebar
        signOutAction={signOutAction}
        userFooter={
          <Suspense
            fallback={<div className="h-8 w-full animate-pulse rounded bg-muted" />}
          >
            <SidebarUserEmail />
          </Suspense>
        }
      />
      <div className="flex min-w-0 flex-1 flex-col">{children}</div>
    </div>
  );
}
