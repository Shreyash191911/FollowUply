import { ReconnectGoogleButton } from "@/app/(app)/settings/ReconnectGoogleButton";

export default function SettingsPage() {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6">
      <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Settings</h1>
      <p className="mt-2 text-sm text-slate-600">
        Gmail connection and follow-up delay settings will be configured in this section.
      </p>

      <div className="mt-6 space-y-3">
        <h2 className="text-sm font-semibold text-slate-900">Gmail</h2>
        <p className="text-sm text-slate-600">
          If you just added Gmail scopes, you must reconnect Google once so we can obtain a refresh
          token and Gmail permissions.
        </p>
        <ReconnectGoogleButton />
      </div>
    </section>
  );
}
