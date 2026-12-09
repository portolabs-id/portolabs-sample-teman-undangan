import type { Metadata } from "next";
import Link from "next/link";
import { Brand } from "@/components/brand";
import { ThemeGallery } from "@/components/themes/theme-gallery";
import { THEMES } from "@/lib/themes/catalog";

const BASIC = THEMES.filter((theme) => theme.tier === "dasar").length;

export const metadata: Metadata = {
  title: `${THEMES.length} tema undangan pernikahan digital | Teman Undangan`,
  description: `${THEMES.length} tema undangan pernikahan digital: adat, floral, mewah, vintage, modern, dan tematik. Lihat pratinjau penuh tiap tema sebelum memilih.`,
};

export default function ThemeListPage() {
  return (
    <div className="landing">
      <header className="landing__bar">
        <Brand />
        <nav className="landing__nav">
          <Link href="/login" className="btn btn--soft">Masuk</Link>
          <Link href="/register?tujuan=undangan" className="btn btn--solid">Buat undangan</Link>
        </nav>
      </header>
      <main className="shell tema-page">
        <h1>{THEMES.length} tema undangan</h1>
        <p className="tema-page__lede">
          {BASIC} tema dasar termasuk Paket Utama, {THEMES.length - BASIC} lainnya terbuka dengan Paket Premium. Buka
          satu tema untuk melihatnya utuh. Tema bisa diganti kapan saja tanpa mengubah isi maupun link undangan.
        </p>
        <ThemeGallery />
      </main>
    </div>
  );
}
