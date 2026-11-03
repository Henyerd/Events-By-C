import { AuthForm } from "@/components/auth-form";
import { login } from "../actions";

export default function LoginPage() {
  return (
    <main className="flex flex-1 items-center justify-center px-6">
      <AuthForm mode="login" action={login} />
    </main>
  );
}
