"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LOCALES = [
  { code: "en", label: "EN" },
  { code: "es", label: "ES" },
  { code: "pt", label: "PT" },
];

export default function LocaleSwitcher({ currentLocale }: { currentLocale: string }) {
  const pathname = usePathname();

  function switchTo(locale: string) {
    // Replace current locale prefix
    const segments = pathname.split("/").filter(Boolean);
    if (LOCALES.some(l => l.code === segments[0])) {
      segments[0] = locale;
    } else {
      segments.unshift(locale);
    }
    return "/" + segments.join("/");
  }

  return (
    <div className="flex gap-1">
      {LOCALES.map((l) => (
        <Link
          key={l.code}
          href={switchTo(l.code)}
          className={`text-xs px-2 py-1 rounded transition-colors ${
            l.code === currentLocale
              ? "bg-emerald-600 text-white"
              : "text-slate-400 hover:text-slate-200 hover:bg-slate-700/30"
          }`}
        >
          {l.label}
        </Link>
      ))}
    </div>
  );
}
