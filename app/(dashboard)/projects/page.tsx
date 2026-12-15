import { Suspense } from "react";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { listProjectsFromSupabase } from "@/features/projects/infrastructure/supabase-project-repository";
import { ProjectsWorkspace } from "@/features/projects/presentation/projects-workspace";
import { Skeleton, SkeletonText } from "@/shared/components/ui/skeleton";
import { createClient } from "@/utils/supabase/server";

function ProjectsLoadingSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading projects"
      className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-6 sm:gap-8 sm:px-6 sm:py-8 lg:px-8 lg:py-10"
    >
      <span className="sr-only">Loading projects...</span>

      {/* Header Skeleton */}
      <div className="space-y-2">
        <Skeleton className="h-3.5 w-28 rounded-md" />
        <div className="flex items-center gap-2.5">
          <Skeleton className="h-8 w-32 rounded-lg sm:h-9" />
          <Skeleton className="h-6 w-10 rounded-full" />
        </div>
        <Skeleton className="h-4 w-72 max-w-full rounded-md" />
      </div>

      {/* Search, Filter & Add Button Skeleton */}
      <div className="flex w-full flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex w-full flex-col gap-2.5 sm:flex-row sm:items-center lg:flex-1">
          <Skeleton className="h-11 w-full rounded-lg sm:h-10 sm:max-w-sm" />
          <Skeleton className="h-11 w-full rounded-lg sm:h-10 sm:w-36" />
        </div>
        <Skeleton className="h-11 w-full rounded-lg sm:h-10 sm:w-32" />
      </div>

      {/* Project Cards Grid Skeleton */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
        {Array.from({ length: 6 }, (_, index) => (
          <div
            key={index}
            className="flex flex-col overflow-hidden rounded-2xl border border-border bg-surface-elevated shadow-xs"
          >
            <Skeleton variant="rectangular" className="aspect-video w-full" />

            <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <Skeleton className="h-5 w-2/3 rounded-md" />
                  <Skeleton className="h-3 w-24 rounded-md" />
                </div>

                <SkeletonText lines={2} />

                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  <Skeleton className="h-5 w-16 rounded-md" />
                  <Skeleton className="h-5 w-20 rounded-md" />
                  <Skeleton className="h-5 w-14 rounded-md" />
                </div>
              </div>

              <div className="mt-4 flex items-center justify-end gap-2 border-t border-border pt-3">
                <Skeleton className="h-9 w-9 rounded-lg sm:h-8 sm:w-8" />
                <Skeleton className="h-9 w-9 rounded-lg sm:h-8 sm:w-8" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

async function ProjectsContent() {
  await io();
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/");
  }

  const { projects, error } = await listProjectsFromSupabase(supabase);

  return <ProjectsWorkspace initialProjects={projects} initialError={error} />;
}

export default function ProjectsPage() {
  return (
    <Suspense fallback={<ProjectsLoadingSkeleton />}>
      <ProjectsContent />
    </Suspense>
  );
}
