import { redirect } from "next/navigation";
import { AuthForm } from "../auth/auth-form";
import { getCurrentUser } from "../lib/auth";

export default async function RegisterPage() {
  const user = await getCurrentUser();

  if (user) {
    redirect("/");
  }

  return (
    <main className="min-h-screen bg-[#f6f7f8] px-6 py-12 text-[#111827]">
      <AuthForm mode="register" />
    </main>
  );
}
