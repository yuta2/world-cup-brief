import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-6xl font-bold text-slate-600 mb-4">404</h1>
        <p className="text-slate-400 mb-6">Match not found</p>
        <Link href="/en" className="text-emerald-400 hover:underline text-sm">
          ← Back to Matchday
        </Link>
      </div>
    </div>
  );
}
