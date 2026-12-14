import { Suspense } from "react";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { StatCard } from "@/shared/components/ui/card";
import { EmptyState } from "@/shared/components/ui/empty-state";
import { LoadingSection } from "@/shared/components/ui/loader";
import { Notification } from "@/shared/components/ui/notification";
import { createClient } from "@/utils/supabase/server";

interface DashboardWorkspaceProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

interface DashboardCounts {
  projects: number;
  testimonials: number;
  about: number;
  blogs: number;
  skills: number;
  messages: number;
  unreadMessages: number;
}

function FolderIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-5 w-5"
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

function QuoteIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-5 w-5"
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

function UserIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-5 w-5"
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

function ArticleIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-5 w-5"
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

function StarIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-5 w-5"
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

function MessageIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-5 w-5"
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

async function safeTableCount(
  supabase: ReturnType<typeof createClient>,
  table: string,
  filter?: { column: string; value: boolean },
): Promise<number> {
  try {
    let query = supabase
      .from(table)
      .select("*", { count: "exact", head: true });

    if (filter) {
      query = query.eq(filter.column, filter.value);
    }

    const { count, error } = await query;
    if (error || typeof count !== "number") {
      return 0;
    }
    return count;
  } catch {
    return 0;
  }
}

async function getDashboardCounts(
  supabase: ReturnType<typeof createClient>,
): Promise<DashboardCounts> {
  const [
    projects,
    testimonials,
    about,
    blogs,
    skills,
    messages,
    unreadMessages,
  ] = await Promise.all([
    safeTableCount(supabase, "projects"),
    safeTableCount(supabase, "testimonials"),
    safeTableCount(supabase, "about_features"),
    safeTableCount(supabase, "blogs"),
    safeTableCount(supabase, "skills"),
    safeTableCount(supabase, "contacts"),
    safeTableCount(supabase, "contacts", { column: "is_read", value: false }),
  ]);

  return {
    projects,
    testimonials,
    about,
    blogs,
    skills,
    messages,
    unreadMessages,
  };
}

async function DashboardWorkspace({ searchParams }: DashboardWorkspaceProps) {
  await io();
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/");
  }

  const [resolvedParams, counts] = await Promise.all([
    searchParams,
    getDashboardCounts(supabase),
  ]);

  const showLoginNotification = resolvedParams.login === "success";
  const totalItems =
    counts.projects +
    counts.testimonials +
    counts.about +
    counts.blogs +
    counts.skills +
    counts.messages;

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

      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-6 sm:gap-8 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
        <header className="space-y-1">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Overview
          </p>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Dashboard
          </h1>
          <p className="text-sm text-muted-foreground">
            Summary of your portfolio content and incoming messages.
          </p>
        </header>

        {/* Responsive 2-col (mobile & tablet) -> 3-col (desktop) summary cards */}
        <section
          aria-labelledby="overview-cards-heading"
          className="space-y-4"
        >
          <h2 id="overview-cards-heading" className="sr-only">
            Portfolio Summary Cards
          </h2>

          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 lg:gap-5">
            <StatCard
              title="Projects"
              count={counts.projects}
              description="Published and draft portfolio projects"
              href="/projects"
              icon={<FolderIcon />}
            />

            <StatCard
              title="Testimonials"
              count={counts.testimonials}
              description="Client reviews and endorsements"
              href="/testimonials"
              icon={<QuoteIcon />}
            />

            <StatCard
              title="About Us"
              count={counts.about}
              description="Profile bio and background sections"
              href="/about"
              icon={<UserIcon />}
            />

            <StatCard
              title="Blogs"
              count={counts.blogs}
              description="Articles and technical write-ups"
              href="/blog"
              icon={<ArticleIcon />}
            />

            <StatCard
              title="Skills"
              count={counts.skills}
              description="Technologies and core competencies"
              href="/skills"
              icon={<StarIcon />}
            />

            <StatCard
              title="Messages"
              count={counts.messages}
              description="Contact form inquiries"
              href="/messages"
              icon={<MessageIcon />}
              badgeCount={counts.unreadMessages}
              badgeLabel="unread"
            />
          </div>
        </section>

        {totalItems === 0 ? (
          <EmptyState
            size="sm"
            title="No portfolio content yet"
            description="Your summary cards are ready. Add projects, testimonials, blogs, skills, or profile details to populate your dashboard."
          />
        ) : null}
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
