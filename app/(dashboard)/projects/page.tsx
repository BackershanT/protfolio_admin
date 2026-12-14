import { Suspense } from "react";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { listProjectsFromSupabase } from "@/features/projects/infrastructure/supabase-project-repository";
import { ProjectsWorkspace } from "@/features/projects/presentation/projects-workspace";
import { LoadingSection } from "@/shared/components/ui/loader";
import { createClient } from "@/utils/supabase/server";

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
    <Suspense
      fallback={
        <div className="flex flex-1 items-center justify-center p-4 sm:p-8">
          <div className="w-full max-w-md">
            <LoadingSection
              label="Loading projects..."
              description="Fetching your portfolio projects."
            />
          </div>
        </div>
      }
    >
      <ProjectsContent />
    </Suspense>
  );
}
