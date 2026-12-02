"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { authenticate, type FormState } from "@/lib/actions";

const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700";

export function LoginForm() {
  const [email, setEmail] = useState("");
  const [errorMessage, formAction, isPending] = useActionState<FormState, FormData>(
    authenticate,
    undefined,
  );

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <label
          htmlFor="email"
          className="mb-1 block text-sm font-medium text-slate-800"
        >
          Email
        </label>
        <input
          id="email"
          type="email"
          name="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
          required
          className={inputClass}
        />
      </div>

      <div>
        <label
          htmlFor="password"
          className="mb-1 block text-sm font-medium text-slate-800"
        >
          Password
        </label>
        <input
          id="password"
          type="password"
          name="password"
          minLength={8}
          autoComplete="current-password"
          required
          className={inputClass}
        />
      </div>

      <button
        disabled={isPending}
        aria-disabled={isPending}
        type="submit"
        className="w-full rounded-lg bg-blue-700 px-4 py-2 font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
      >
        {isPending ? "Signing in..." : "Sign In"}
      </button>

      <p className="text-sm text-slate-600">
        Don't have an account?{" "}
        <Link href="/signup" className="font-semibold text-blue-700 hover:underline">
          Sign up
        </Link>
      </p>

      {errorMessage && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {errorMessage}
        </p>
      )}
    </form>
  );
}