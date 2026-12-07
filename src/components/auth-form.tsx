"use client";

import Link from "next/link";
import { useActionState } from "react";
import type { AuthFormState } from "@/types";

type Props = {
  mode: "login" | "signup";
  action: (prev: AuthFormState, formData: FormData) => Promise<AuthFormState>;
};

const inputClass =
  "w-full border border-stone bg-white px-4 py-3 text-ink outline-none transition-colors focus:border-accent";
const labelClass = "type-label mb-2 block text-muted";

export function AuthForm({ mode, action }: Props) {
  const [state, formAction, pending] = useActionState(action, {});
  const isLogin = mode === "login";

  return (
    <form
      action={formAction}
      className="flex w-full flex-col gap-6 border border-stone bg-white p-8 sm:p-10"
    >
      <div>
        <p className="type-eyebrow text-accent">Account</p>
        <h1 className="type-h2 mt-3">{isLogin ? "Log in" : "Sign up"}</h1>
      </div>

      <div>
        <label htmlFor="email" className={labelClass}>Email</label>
        <input id="email" name="email" type="email" required autoComplete="email"
          className={`${inputClass} bg-paper`} />
      </div>

      <div>
        <label htmlFor="password" className={labelClass}>Password</label>
        <input id="password" name="password" type="password" required minLength={6}
          autoComplete={isLogin ? "current-password" : "new-password"}
          className={`${inputClass} bg-paper`} />
      </div>

      {state.error && <p className="type-small text-brick">{state.error}</p>}
      {state.message && <p className="type-small text-moss">{state.message}</p>}

      <button
        type="submit"
        disabled={pending}
        className="type-label inline-flex items-center justify-center bg-accent px-7 py-3.5 text-paper transition-colors hover:bg-accent-dark disabled:opacity-50"
      >
        {pending ? "Please wait..." : isLogin ? "Log in" : "Sign up"}
      </button>

      <p className="type-small text-muted">
        {isLogin ? (
          <>
            No account?{" "}
            <Link href="/signup" className="text-accent underline underline-offset-4 hover:text-accent-dark">
              Sign up
            </Link>
          </>
        ) : (
          <>
            Already have an account?{" "}
            <Link href="/login" className="text-accent underline underline-offset-4 hover:text-accent-dark">
              Log in
            </Link>
          </>
        )}
      </p>
    </form>
  );
}
