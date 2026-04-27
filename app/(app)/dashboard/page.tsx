import { getServerSession } from "next-auth";

import { authOptions } from "@/lib/auth";
import { getThreadBucketsForDashboard, refreshFollowUpStatusForUser } from "@/lib/services/email-threads";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;

  if (!userId) {
    return null;
  }

  await refreshFollowUpStatusForUser(userId);
  const { needsFollowUp, replied } = await getThreadBucketsForDashboard(userId);

  return (
    <section className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Dashboard</h1>
        <p className="mt-2 text-sm text-slate-600">
          Auth is connected. Next we will load Gmail threads and follow-up suggestions here.
        </p>
      </header>

      <div className="grid gap-4 md:grid-cols-3">
        <article className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">User</p>
          <p className="mt-1 font-medium text-slate-900">{session?.user?.name ?? "Unknown user"}</p>
        </article>
        <article className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Subscription</p>
          <p className="mt-1 font-medium text-slate-900">{session?.user?.subscriptionStatus}</p>
        </article>
        <article className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Monthly usage</p>
          <p className="mt-1 font-medium text-slate-900">{session?.user?.usageCount} follow-ups</p>
        </article>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <article className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="font-semibold text-slate-900">Needs Follow-up</h2>
          <div className="mt-4 space-y-3">
            {needsFollowUp.length === 0 ? (
              <p className="text-sm text-slate-500">No pending follow-ups.</p>
            ) : (
              needsFollowUp.slice(0, 10).map((thread) => (
                <div key={thread.id} className="rounded-lg border border-slate-200 p-3">
                  <p className="text-sm font-medium text-slate-900">{thread.subject}</p>
                  <p className="mt-1 text-xs text-slate-500">{thread.recipient}</p>
                </div>
              ))
            )}
          </div>
        </article>

        <article className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="font-semibold text-slate-900">Replied</h2>
          <div className="mt-4 space-y-3">
            {replied.length === 0 ? (
              <p className="text-sm text-slate-500">No replied threads yet.</p>
            ) : (
              replied.slice(0, 10).map((thread) => (
                <div key={thread.id} className="rounded-lg border border-slate-200 p-3">
                  <p className="text-sm font-medium text-slate-900">{thread.subject}</p>
                  <p className="mt-1 text-xs text-slate-500">{thread.recipient}</p>
                </div>
              ))
            )}
          </div>
        </article>
      </div>
    </section>
  );
}
