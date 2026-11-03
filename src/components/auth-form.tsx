"use client";

import Link from "next/link";
import { useActionState } from "react";
import type { AuthFormState } from "@/types";

type Props = {
  mode: "login" | "signup";
  action: (prev: AuthFormState, formData: FormData) => Promise<AuthFormState>;
};

export function AuthForm({ mode, action }: Props) {
  const [state, formAction, pending] = useActionState(action, {});
  const isLogin = mode === "login";

  return (
    <form action={formAction} className="flex w-full max-w-sm flex-col gap-4">
      <h1 className="text-2xl font-bold">{isLogin ? "Log in" : "Sign up"}</h1>

      <label className="flex flex-col gap-1 text-sm">
        Email
        <input
          name="email"
          type="email"
          required
          autoComplete="email"
          className="rounded-md border border-foreground/30 bg-transparent px-3 py-2"
        />
      </label>

      <label className="flex flex-col gap-1 text-sm">
        Password
        <input
          name="password"
          type="password"
          required
          minLength={6}
          autoComplete={isLogin ? "current-password" : "new-password"}
          className="rounded-md border border-foreground/30 bg-transparent px-3 py-2"
        />
      </label>

      {state.error && <p className="text-sm text-red-600">{state.error}</p>}
      {state.message && <p className="text-sm text-green-600">{state.message}</p>}

      <button
        type="submit"
        disabled={pending}
        className="rounded-md bg-foreground px-4 py-2 text-background disabled:opacity-50"
      >
        {pending ? "Please wait..." : isLogin ? "Log in" : "Sign up"}
      </button>

      <p className="text-sm opacity-70">
        {isLogin ? (
          <>
            No account? <Link href="/signup" className="underline">Sign up</Link>
          </>
        ) : (
          <>
            Already have an account? <Link href="/login" className="underline">Log in</Link>
          </>
        )}
      </p>
    </form>
  );
}
