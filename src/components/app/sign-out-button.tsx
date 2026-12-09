"use client";
import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { signOut } from "@/lib/auth/client";

/** Ends the session and returns to the login page. */
export function SignOutButton() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function onClick() {
    startTransition(async () => {
      await signOut();
      router.push("/login");
      router.refresh();
    });
  }

  return (
    <button type="button" className="btn btn--outline" onClick={onClick} disabled={pending}>
      <LogOut size={16} aria-hidden="true" style={{ marginRight: "0.45rem" }} />
      {pending ? "Keluar…" : "Keluar"}
    </button>
  );
}
