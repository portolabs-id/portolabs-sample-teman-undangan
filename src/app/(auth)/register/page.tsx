import Link from "next/link";
import { AuthForm } from "@/components/auth-form";
import { Brand } from "@/components/brand";
import { parseGoal } from "@/lib/onboarding/goal";
import { isThemeId } from "@/lib/themes/catalog";
import { getTurnstileSiteKey } from "@/lib/turnstile/verify";

// The Turnstile site key is read from the Worker env at request time, so this
// page must not be prerendered at build time.
export const dynamic = "force-dynamic";

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ tujuan?: string; tema?: string }> }) {
  const { tujuan, tema } = await searchParams;
  const goal = parseGoal(tujuan);
  const turnstileSiteKey = await getTurnstileSiteKey();
  return (
    <div className="auth__card">
      <div>
        <Brand />
        <h1 className="auth__title">Daftar</h1>
        <p className="auth__subtitle">
          {goal === "undangan"
            ? "Buat akun, lalu susun undangan pertama Anda malam ini."
            : "Buat akun, lalu mulai rencanakan pernikahan Anda."}
        </p>
      </div>
      <AuthForm mode="register" goal={goal} theme={isThemeId(tema) ? tema : undefined} turnstileSiteKey={turnstileSiteKey} />
      <p className="auth__hint">
        Sudah punya akun? <Link href="/login">Masuk</Link>
      </p>
    </div>
  );
}
