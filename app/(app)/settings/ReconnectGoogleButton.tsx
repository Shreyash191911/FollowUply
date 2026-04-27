"use client";

import { signIn, signOut } from "next-auth/react";

export function ReconnectGoogleButton() {
  return (
    <div className="flex flex-wrap gap-3">
      <button
        type="button"
        className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800"
        onClick={() => signIn("google", { callbackUrl: "/settings" })}
      >
        Reconnect Google (Gmail access)
      </button>
      <button
        type="button"
        className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
        onClick={() => signOut({ callbackUrl: "/" })}
      >
        Sign out
      </button>
    </div>
  );
}

