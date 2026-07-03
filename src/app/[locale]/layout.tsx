import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Link from "next/link";
import "./globals.css";
import LocaleSwitcher from "@/components/LocaleSwitcher";
import ThemeToggle from "@/components/ThemeToggle";
import en from "@/../public/locales/en.json";
import es from "@/../public/locales/es.json";
import pt from "@/../public/locales/pt.json";

const inter = Inter({ subsets: ["latin"] });
const LOCALE_MAP: Record<string, typeof en> = { en, es, pt };

export async function generateMetadata({ params }: { params: { locale: string } }): Promise<Metadata> {
  const t = LOCALE_MAP[params.locale] ?? en;
  return {
    title: t.site.title,
    description: t.site.description,
    openGraph: { title: t.site.title, description: t.site.description },
  };
}

export default function RootLayout({
  children, params,
}: {
  children: React.ReactNode; params: { locale: string };
}) {
  const locale = params.locale || "en";
  const t = LOCALE_MAP[locale] ?? en;

  return (
    <html lang={locale}>
      <head>
        <link rel="alternate" hrefLang="en" href={`https://world-cup-brief-mauve.vercel.app/en`} />
        <link rel="alternate" hrefLang="es" href={`https://world-cup-brief-mauve.vercel.app/es`} />
        <link rel="alternate" hrefLang="pt" href={`https://world-cup-brief-mauve.vercel.app/pt`} />
      </head>
      <body className={`${inter.className} antialiased bg-[#0A1428]`}>
        <nav className="border-b border-slate-700/30 bg-slate-900/50 backdrop-blur">
          <div className="max-w-[1400px] mx-auto px-4 py-3 flex items-center gap-6">
            <Link href={`/${locale}`} className="text-emerald-400 font-bold tracking-tight">CoderCup 2026</Link>
            <div className="flex gap-4">
              <Link href={`/${locale}`} className="text-sm text-slate-300 hover:text-emerald-400 transition-colors">
                {t.navHome}
              </Link>
              <Link href={`/${locale}/groups`} className="text-sm text-slate-300 hover:text-emerald-400 transition-colors">
                {t.navGroups}
              </Link>
            </div>
            <div className="ml-auto flex items-center gap-2">
              <ThemeToggle />
              <LocaleSwitcher currentLocale={locale} />
            </div>
          </div>
        </nav>
        {children}
      </body>
    </html>
  );
}
