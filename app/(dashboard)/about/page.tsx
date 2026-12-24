import { Suspense } from "react";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { listAboutFeaturesFromSupabase } from "@/features/about/infrastructure/supabase-about-repository";
import { AboutWorkspace } from "@/features/about/presentation/about-workspace";
import { Skeleton, SkeletonText } from "@/shared/components/ui/skeleton";
import { createClient } from "@/utils/supabase/server";

function AboutLoadingSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading About Me"
      className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-6 sm:gap-8 sm:px-6 sm:py-8 lg:px-8 lg:py-10"
    >
      <span className="sr-only">Loading About Me highlights...</span>

      <div className="space-y-2">
        <Skeleton className="h-3.5 w-28 rounded-md" />
        <div className="flex items-center gap-2.5">
          <Skeleton className="h-8 w-36 rounded-lg sm:h-9" />
          <Skeleton className="h-6 w-10 rounded-full" />
        </div>
        <Skeleton className="h-4 w-72 max-w-full rounded-md" />
      </div>

      <div className="flex w-full flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <Skeleton className="h-11 w-full rounded-lg sm:h-10 sm:max-w-sm" />
        <Skeleton className="h-11 w-full rounded-lg sm:h-10 sm:w-36" />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
        {Array.from({ length: 3 }, (_, index) => (
          <div
            key={index}
            className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-surface-elevated p-5 shadow-xs sm:p-6"
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <Skeleton className="h-10 w-10 rounded-xl" />
                <Skeleton className="h-5 w-20 rounded-full" />
              </div>
              <Skeleton className="h-5 w-2/3 rounded-md" />
              <SkeletonText lines={3} />
            </div>
            <div className="flex items-center justify-end gap-2 border-t border-border pt-3">
              <Skeleton className="h-9 w-9 rounded-lg sm:h-8 sm:w-8" />
              <Skeleton className="h-9 w-9 rounded-lg sm:h-8 sm:w-8" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

async function AboutContent() {
  await io();
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/");
  }

  const { features, error } = await listAboutFeaturesFromSupabase(supabase);

  return <AboutWorkspace initialFeatures={features} initialError={error} />;
}

export default function AboutPage() {
  return (
    <Suspense fallback={<AboutLoadingSkeleton />}>
      <AboutContent />
    </Suspense>
  );
}
