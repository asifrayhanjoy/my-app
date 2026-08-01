import type { ReactNode } from "react";
import { AppShell } from "./components/app-shell";
import { getCurrentUser } from "./lib/auth";

export default async function Template({ children }: { children: ReactNode }) {
  const user = await getCurrentUser();

  return (
    <AppShell
      currentUser={
        user
          ? {
              name: user.name,
              email: user.email,
              logoUrl: user.business.logoUrl,
            }
          : null
      }
    >
      {children}
    </AppShell>
  );
}
