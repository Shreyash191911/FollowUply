import Link from "next/link";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";

import { authOptions } from "@/lib/auth";

export default async function Home() {
  const session = await getServerSession(authOptions);

  if (session?.user?.id) {
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      <main className="mx-auto flex w-full max-w-5xl flex-col gap-10 px-6 py-20">
        <div className="inline-flex w-fit items-center rounded-full border border-slate-200 bg-white px-4 py-1 text-sm font-medium text-slate-700">
          FollowUply MVP - Step 1 complete
        </div>

        <section className="space-y-4">
          <h1 className="text-4xl font-semibold tracking-tight">Follow up faster, close more clients.</h1>
          <p className="max-w-2xl text-lg text-slate-600">
            FollowUply helps freelancers and small agencies detect unanswered emails, generate
            smart follow-ups with AI, and send them from Gmail in one workflow.
          </p>
        </section>

        <section className="grid gap-4 md:grid-cols-3">
          <article className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="font-semibold">Tech foundation</h2>
            <p className="mt-2 text-sm text-slate-600">
              Next.js App Router + Tailwind + TypeScript, with backend API routes ready.
            </p>
          </article>
          <article className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="font-semibold">Data layer</h2>
            <p className="mt-2 text-sm text-slate-600">
              Prisma schema is ready for users, subscriptions, sessions, and email threads.
            </p>
          </article>
          <article className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="font-semibold">Integrations ready</h2>
            <p className="mt-2 text-sm text-slate-600">
              Project dependencies and environment template are set for Google, OpenAI, and Dodo.
            </p>
          </article>
        </section>

        <div className="flex flex-wrap gap-3">
          <Link
            href="/signin"
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800"
          >
            Sign in with Google
          </Link>
          <Link
            href="/dashboard"
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
          >
            Open dashboard
          </Link>
        </div>
      </main>
    </div>
  );
}
