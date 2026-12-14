import Image from "next/image";
import { LoginForm } from "@/features/auth/presentation/login-form";

export default function Home() {
  return (
    <div className="min-h-dvh grid grid-cols-1 bg-background text-foreground lg:grid-cols-2">
      {/* Login Section: full width on mobile & tablet, 50% split half on desktop */}
      <div className="flex min-h-dvh flex-col justify-between px-4 py-6 sm:px-8 sm:py-8 lg:px-12 lg:py-10">
        <header className="mx-auto flex w-full max-w-md items-center justify-between lg:mx-0">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-xs font-semibold text-primary-foreground">
              PA
            </span>
            <span className="text-sm font-semibold tracking-tight sm:text-base">
              Portfolio Admin
            </span>
          </div>
          <span className="rounded-md border border-border bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
            Admin Portal
          </span>
        </header>

        <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-8 sm:py-12">
          <section
            aria-labelledby="login-heading"
            className="w-full space-y-6 rounded-2xl border border-border bg-surface-elevated p-5 shadow-xs sm:p-8"
          >
            <div className="space-y-2">
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Welcome back
              </p>
              <h1
                id="login-heading"
                className="text-2xl font-semibold tracking-tight sm:text-3xl"
              >
                Sign in to your account
              </h1>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Enter your administrator credentials to manage projects, skills,
                experience, and messages.
              </p>
            </div>

            <LoginForm />
          </section>
        </main>

        <footer className="mx-auto w-full max-w-md text-center text-xs text-muted-foreground lg:mx-0 lg:text-left">
          Protected portfolio administration workspace
        </footer>
      </div>

      {/* Showcase Picture Half: visible on desktop (>= 1024px) */}
      <aside
        aria-label="Portfolio studio showcase"
        className="relative hidden overflow-hidden border-l border-border bg-surface lg:block"
      >
        <Image
          src="/login-showcase.jpg"
          alt="Minimalist dark slate creative studio desk with geometric prisms"
          fill
          sizes="50vw"
          priority
          className="object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent"
        />
        <div className="absolute inset-x-0 bottom-0 p-10 text-white">
          <p className="text-xs font-medium uppercase tracking-widest text-white/75">
            Portfolio Management
          </p>
          <p className="mt-2 max-w-md text-xl font-semibold leading-snug tracking-tight">
            Curate your work, experience, and inquiries from one focused control
            center.
          </p>
        </div>
      </aside>
    </div>
  );
}
