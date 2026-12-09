import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { ThemedTemplate } from "@/components/templates/themed";
import { TierBadge } from "@/components/themes/tier-badge";
import { getTheme, isThemeId } from "@/lib/themes/catalog";
import { sampleView } from "@/lib/themes/sample";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  if (!isThemeId(id)) return { title: "Tema tidak ditemukan" };
  const theme = getTheme(id);
  return { title: `Tema ${theme.name} | Teman Undangan`, description: `Pratinjau tema undangan ${theme.name}: ${theme.note}.` };
}

/** One theme shown whole, filled with sample contents. */
export default async function ThemeDetailPage({ params }: Props) {
  const { id } = await params;
  if (!isThemeId(id)) notFound();
  const theme = getTheme(id);
  const view = sampleView(id, new Date().getTime());

  return (
    <>
      {/* The landing tokens stop at the bar: the theme below brings its own. */}
      <div className="landing tema-head">
        <header className="tema-bar">
          <Link href="/tema" className="tema-bar__back">
            <ArrowLeft size={18} aria-hidden="true" />
            Semua tema
          </Link>
          <h1 className="tema-bar__title">
            {theme.name}
            <TierBadge tier={theme.tier} />
          </h1>
          <Link href={`/register?tujuan=undangan&tema=${theme.id}`} className="btn btn--solid">Pakai tema ini</Link>
        </header>
      </div>
      <div className="tema-info">
        <p>
          {theme.note}. {theme.tier === "premium" ? "Tema ini khusus Paket Premium." : "Tema ini termasuk Paket Utama."}
        </p>
        <p>
          Nama, tanggal, lokasi, dan rekening di bawah hanya contoh. Sudah punya akun? Ganti tema dari langkah Tema saat
          menyunting undangan.
        </p>
      </div>
      <div className="tema-frame">
        <ThemedTemplate theme={theme} view={view} guest="Nama Tamu" />
      </div>
    </>
  );
}
