import Link from "next/link";

export default function NotFound() {
  return (
    <main className="min-h-screen bg-[#0A1428] text-white flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-6xl font-bold text-emerald-400 mb-4">404</h1>
        <p className="text-slate-400 mb-6">Match not found</p>
        <Link href="/" className="text-emerald-400 hover:underline">
          ← Back to bracket
        </Link>
      </div>
    </main>
  );
}
