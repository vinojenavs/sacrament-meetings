import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { SignOutButton } from "@/components/SignOut";
import { Suspense } from "react";

async function DashboardUserSection() {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  const displayName = session.user.name || "Bishop";

  return (
    <>
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-xl font-bold text-slate-900">Dashboard</h1>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <h2 className="text-lg font-semibold text-slate-900">
          Welcome, {displayName}
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Manage upcoming Sunday programs, hymns, prayers, and speakers in one place.
        </p>
      </section>
    </>
  );
}

function DashboardUserFallback() {
  return (
    <>
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-xl font-bold text-slate-900">Dashboard</h1>
        <div className="h-9 w-24 animate-pulse rounded-lg bg-slate-200" />
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="h-6 w-48 animate-pulse rounded bg-slate-200" />
        <p className="mt-2 text-sm text-slate-600">
          Manage upcoming Sunday programs, hymns, prayers, and speakers in one place.
        </p>
      </section>
    </>
  );
}

export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <main className="mx-auto max-w-5xl space-y-8 px-4 py-8">
        <Suspense fallback={<DashboardUserFallback />}>
          <DashboardUserSection />
        </Suspense>

        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                Meeting Agendas
              </h3>
              <p className="text-sm text-slate-600">
                Create a weekly sacrament meeting program.
              </p>
            </div>

            <Link
              href="/meetings/new"
              className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800"
            >
              New Meeting Program
            </Link>
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                Meeting Agendas
              </h3>
              <p className="text-sm text-slate-600">
                Open a weekly sacrament meeting program.
              </p>
            </div>

            <Link
              href="/meetings"
              className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800"
            >
              Open Meeting Program
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}