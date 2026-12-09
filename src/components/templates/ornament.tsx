import type { ThemeLook } from "@/lib/themes/catalog";

type Kind = Exclude<ThemeLook["ornament"], "tanpa">;

/** Line drawings on a 120 by 24 grid, stroked in the theme's accent colour. */
const PATHS: Record<Kind, string> = {
  garis: "M10 12H50M70 12H110M60 7l5 5-5 5-5-5z",
  daun: "M10 12H110M60 12c-6-9-14-9-18 0c4 9 12 9 18 0zM60 12c6-9 14-9 18 0c-4 9-12 9-18 0z",
  bunga:
    "M10 12H44M76 12H110M57.5 12a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0M56 5a4 4 0 1 0 8 0a4 4 0 1 0-8 0" +
    "M63 10a4 4 0 1 0 8 0a4 4 0 1 0-8 0M60 18a4 4 0 1 0 8 0a4 4 0 1 0-8 0M52 18a4 4 0 1 0 8 0a4 4 0 1 0-8 0" +
    "M49 10a4 4 0 1 0 8 0a4 4 0 1 0-8 0",
  gunungan: "M60 2C52 9 48 14 48 19c0 2 2 3 4 3h16c2 0 4-1 4-3 0-5-4-10-12-17zM60 8v14M10 22H40M80 22H110",
  atap: "M20 20C34 18 44 12 50 3c2 8 6 11 10 11s8-3 10-11c6 9 16 15 30 17M30 22H90",
  layar: "M30 19h60l-6 4H36zM60 19V2M60 3l22 14H60zM58 6L40 17h18z",
  awan: "M22 16c0-5 5-8 9-6 1-5 9-7 12-2 4-2 8 1 8 5M69 16c0-5 5-8 9-6 1-5 9-7 12-2 4-2 8 1 8 5M14 20H106",
  wajik: "M60 3l9 9-9 9-9-9zM36 7l5 5-5 5-5-5zM84 7l5 5-5 5-5-5zM10 12H26M94 12H110",
  bintang:
    "M60 2l2.5 7.5L70 12l-7.5 2.5L60 22l-2.5-7.5L50 12l7.5-2.5zM34 9l1 3 3 1-3 1-1 3-1-3-3-1 3-1z" +
    "M86 9l1 3 3 1-3 1-1 3-1-3-3-1 3-1z",
  matahari: "M44 20a16 16 0 0 1 32 0M60 0v3M42 6l2 2.5M78 6l-2 2.5M34 16l3 1M86 16l-3 1M10 20H110",
  deco: "M60 21L44 5M60 21L52 3M60 21V2M60 21L68 3M60 21L76 5M40 21H80M10 21H32M88 21H110",
  perangko:
    "M35 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0M58 6c5-3 9 3 14 0s9 3 14 0s9 3 14 0M58 12c5-3 9 3 14 0s9 3 14 0s9 3 14 0" +
    "M58 18c5-3 9 3 14 0s9 3 14 0s9 3 14 0",
  ombak:
    "M10 9c8-6 12 6 20 0s12 6 20 0s12 6 20 0s12 6 20 0s12 6 20 0M10 17c8-6 12 6 20 0s12 6 20 0s12 6 20 0s12 6 20 0s12 6 20 0",
  bentuk: "M33 12a8 8 0 1 0 16 0a8 8 0 1 0-16 0M54 4h16v16H54zM83 4l9 16H74z",
};

export function Ornament({ kind }: { kind: ThemeLook["ornament"] }) {
  if (kind === "tanpa") return null;
  return (
    <svg className="inv-ornament" viewBox="0 0 120 24" fill="none" stroke="currentColor" strokeWidth="1.4"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" data-ornament={kind}>
      <path d={PATHS[kind]} />
    </svg>
  );
}
