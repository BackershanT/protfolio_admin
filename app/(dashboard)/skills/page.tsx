import { Suspense } from "react";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { listSkillsFromSupabase } from "@/features/skills/infrastructure/supabase-skill-repository";
import { SkillsWorkspace } from "@/features/skills/presentation/skills-workspace";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { createClient } from "@/utils/supabase/server";

function SkillsLoadingSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading skills"
      className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-6 sm:gap-8 sm:px-6 sm:py-8 lg:px-8 lg:py-10"
    >
      <span className="sr-only">Loading skills...</span>

      {/* Header Skeleton */}
      <div className="space-y-2">
        <Skeleton className="h-3.5 w-28 rounded-md" />
        <div className="flex items-center gap-2.5">
          <Skeleton className="h-8 w-28 rounded-lg sm:h-9" />
          <Skeleton className="h-6 w-10 rounded-full" />
        </div>
        <Skeleton className="h-4 w-64 max-w-full rounded-md" />
      </div>

      {/* Search, Filter & Add Button Skeleton */}
      <div className="flex w-full flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex w-full flex-col gap-2.5 sm:flex-row sm:items-center lg:flex-1">
          <Skeleton className="h-11 w-full rounded-lg sm:h-10 sm:max-w-sm" />
          <Skeleton className="h-11 w-full rounded-lg sm:h-10 sm:w-36" />
        </div>
        <Skeleton className="h-11 w-full rounded-lg sm:h-10 sm:w-28" />
      </div>

      {/* Skill Cards Grid Skeleton (2-col mobile, 3-col tablet, 4-col desktop) */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 lg:gap-5">
        {Array.from({ length: 8 }, (_, index) => (
          <div
            key={index}
            className="flex flex-col justify-between gap-3 rounded-2xl border border-border bg-surface-elevated p-3 shadow-xs sm:p-4"
          >
            <div className="flex items-center gap-2.5 sm:gap-3">
              <Skeleton className="h-10 w-10 shrink-0 rounded-xl sm:h-11 sm:w-11" />
              <div className="min-w-0 flex-1 space-y-1.5">
                <Skeleton className="h-4 w-20 rounded-md" />
                <Skeleton className="h-4 w-14 rounded-full" />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-border pt-2.5">
              <Skeleton className="h-9 w-9 rounded-lg sm:h-8 sm:w-8" />
              <Skeleton className="h-9 w-9 rounded-lg sm:h-8 sm:w-8" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

async function SkillsContent() {
  await io();
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/");
  }

  const { skills, error } = await listSkillsFromSupabase(supabase);

  return <SkillsWorkspace initialSkills={skills} initialError={error} />;
}

export default function SkillsPage() {
  return (
    <Suspense fallback={<SkillsLoadingSkeleton />}>
      <SkillsContent />
    </Suspense>
  );
}
