import Link from "next/link";
import { db, type ClientAd } from "@/lib/db";
import StatusBadge from "@/components/StatusBadge";
import { anthropicConfigured, openaiConfigured } from "@/lib/ai";

export const dynamic = "force-dynamic";

export default function Dashboard() {
  const clients = db().prepare(`SELECT COUNT(*) AS n FROM clients`).get() as { n: number };
  const library = db().prepare(`SELECT COUNT(*) AS n FROM library_ads`).get() as { n: number };
  const awaiting = db()
    .prepare(`SELECT COUNT(*) AS n FROM client_ads WHERE status='SENT'`)
    .get() as { n: number };
  const changes = db()
    .prepare(`SELECT COUNT(*) AS n FROM client_ads WHERE status='CHANGES_REQUESTED'`)
    .get() as { n: number };

  const recent = db()
    .prepare(
      `SELECT client_ads.*, clients.name AS clientName FROM client_ads
       JOIN clients ON clients.id = client_ads.clientId
       ORDER BY client_ads.updatedAt DESC LIMIT 8`
    )
    .all() as (ClientAd & { clientName: string })[];

  const aiReady = anthropicConfigured() && openaiConfigured();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-cream">Dashboard</h1>
        <p className="mt-1 text-sm text-muted">
          Field Force Media — internal ad engine
        </p>
      </div>

      {!aiReady && (
        <div className="rounded-lg border border-gold/40 bg-gold/10 px-4 py-3 text-sm text-gold">
          AI generation isn&apos;t fully connected yet.{" "}
          {!anthropicConfigured() && "Add ANTHROPIC_API_KEY to .env for ad copy. "}
          {!openaiConfigured() && "Add OPENAI_API_KEY to .env for ad graphics."}
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {[
          { label: "Clients", value: clients.n, href: "/clients" },
          { label: "Library ads", value: library.n, href: "/library" },
          { label: "Awaiting client approval", value: awaiting.n, href: "/clients" },
          { label: "Changes requested", value: changes.n, href: "/clients" },
        ].map((stat) => (
          <Link key={stat.label} href={stat.href} className="card transition hover:border-gold">
            <div className="text-3xl font-bold text-gold">{stat.value}</div>
            <div className="mt-1 text-xs uppercase tracking-wide text-muted">{stat.label}</div>
          </Link>
        ))}
      </div>

      <div className="card">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-semibold text-cream">Recent ad activity</h2>
        </div>
        {recent.length === 0 ? (
          <p className="text-sm text-muted">
            Nothing yet. Add proven ads to your{" "}
            <Link href="/library" className="text-gold underline">library</Link>, create a{" "}
            <Link href="/clients" className="text-gold underline">client</Link>, then generate
            remakes from the client&apos;s page.
          </p>
        ) : (
          <ul className="divide-y divide-line">
            {recent.map((ad) => (
              <li key={ad.id} className="flex items-center justify-between gap-4 py-3">
                <div className="min-w-0">
                  <Link
                    href={`/clients/${ad.clientId}`}
                    className="block truncate text-sm font-medium text-cream hover:text-gold"
                  >
                    {ad.title}
                  </Link>
                  <span className="text-xs text-muted">
                    {ad.clientName} · {ad.kind === "SCRIPT" ? "Script" : "Graphic"}
                  </span>
                </div>
                <StatusBadge status={ad.status} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
