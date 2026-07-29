/* eslint-disable @next/next/no-img-element */
import Image from "next/image";
import { notFound } from "next/navigation";
import { db, type Client, type ClientAd } from "@/lib/db";
import { getInsights } from "@/lib/meta";
import { portalRespond } from "@/app/actions";
import StatusBadge from "@/components/StatusBadge";

export const dynamic = "force-dynamic";

const money = (n: number) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD" });

export default async function PortalPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const client = db().prepare(`SELECT * FROM clients WHERE portalToken=?`).get(token) as
    | Client
    | undefined;
  if (!client) notFound();

  const ads = db()
    .prepare(
      `SELECT * FROM client_ads WHERE clientId=? AND status IN ('SENT','APPROVED','CHANGES_REQUESTED')
       ORDER BY CASE status WHEN 'SENT' THEN 0 ELSE 1 END, updatedAt DESC`
    )
    .all(client.id) as ClientAd[];
  const pending = ads.filter((a) => a.status === "SENT");
  const insights = await getInsights(client);

  return (
    <div className="min-h-screen">
      <header className="border-b border-line bg-panel">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-6 py-4">
          <div className="flex items-center gap-3">
            <Image src="/logo-mark.png" alt="Field Force Media" width={32} height={32} />
            <span className="text-xs font-bold uppercase tracking-widest text-gold">
              Field Force Media
            </span>
          </div>
          <div className="flex items-center gap-3">
            {client.logoUrl && (
              <img
                src={client.logoUrl}
                alt={client.name}
                className="h-8 w-8 rounded-md border border-line bg-panel2 object-contain p-0.5"
              />
            )}
            <span className="text-sm font-semibold text-cream">{client.name}</span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-10 px-6 py-8">
        {/* Insights */}
        <section>
          <div className="mb-4 flex items-center justify-between">
            <h1 className="text-xl font-bold text-cream">Your campaign performance</h1>
            {insights.demo && (
              <span className="badge bg-panel2 text-muted border border-line">
                Sample data — Meta account not connected yet
              </span>
            )}
          </div>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {[
              { label: "Total leads (30 days)", value: insights.totalLeads.toLocaleString() },
              { label: "Cost per lead", value: money(insights.costPerLead) },
              { label: "Ad spend", value: money(insights.spend) },
              { label: "Impressions", value: insights.impressions.toLocaleString() },
            ].map((stat) => (
              <div key={stat.label} className="card">
                <div className="text-2xl font-bold text-gold">{stat.value}</div>
                <div className="mt-1 text-xs uppercase tracking-wide text-muted">{stat.label}</div>
              </div>
            ))}
          </div>
          {insights.error && (
            <p className="mt-2 text-xs text-red-400">
              Couldn&apos;t reach Meta ({insights.error}) — showing sample data.
            </p>
          )}

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <div className="card">
              <h2 className="mb-3 font-semibold text-cream">Currently running</h2>
              <ul className="divide-y divide-line">
                {insights.runningAds.map((ad) => (
                  <li key={ad.name} className="flex items-center justify-between py-2 text-sm">
                    <span className="truncate text-cream/90">{ad.name}</span>
                    <span className="ml-3 shrink-0 text-muted">
                      {ad.leads} leads · {money(ad.costPerLead)}/lead
                    </span>
                  </li>
                ))}
                {insights.runningAds.length === 0 && (
                  <li className="py-2 text-sm text-muted">No active ads right now.</li>
                )}
              </ul>
            </div>
            <div className="card">
              <h2 className="mb-3 font-semibold text-cream">Top performers</h2>
              <ul className="divide-y divide-line">
                {insights.topAds.map((ad, i) => (
                  <li key={ad.name} className="flex items-center justify-between py-2 text-sm">
                    <span className="truncate text-cream/90">
                      <span className="mr-2 text-gold">#{i + 1}</span>
                      {ad.name}
                    </span>
                    <span className="ml-3 shrink-0 text-muted">
                      {ad.leads} leads · {money(ad.costPerLead)}/lead
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Approvals */}
        <section>
          <h2 className="mb-1 text-xl font-bold text-cream">
            Ads to review{" "}
            {pending.length > 0 && (
              <span className="ml-1 rounded-full bg-gold px-2 py-0.5 text-sm text-ink">
                {pending.length}
              </span>
            )}
          </h2>
          <p className="mb-4 text-sm text-muted">
            Approve an ad and we&apos;ll get it live. Request changes and we&apos;ll revise it.
          </p>

          {ads.length === 0 ? (
            <div className="card text-sm text-muted">Nothing to review yet — check back soon.</div>
          ) : (
            <div className="space-y-4">
              {ads.map((ad) => (
                <div key={ad.id} className="card space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h3 className="font-semibold text-cream">{ad.title}</h3>
                    <StatusBadge status={ad.status} />
                  </div>
                  {ad.imageUrl && (
                    <img
                      src={ad.imageUrl}
                      alt={ad.title}
                      className="max-h-96 rounded-lg border border-line object-contain"
                    />
                  )}
                  {ad.copy && (
                    <pre className="whitespace-pre-wrap rounded-lg bg-panel2 p-4 text-sm text-cream/90">
                      {ad.copy}
                    </pre>
                  )}
                  {ad.status === "SENT" && (
                    <div className="grid gap-3 border-t border-line pt-4 md:grid-cols-2">
                      <form action={portalRespond}>
                        <input type="hidden" name="token" value={token} />
                        <input type="hidden" name="adId" value={ad.id} />
                        <input type="hidden" name="decision" value="APPROVED" />
                        <button className="btn w-full justify-center">✓ Approve this ad</button>
                      </form>
                      <form action={portalRespond} className="flex gap-2">
                        <input type="hidden" name="token" value={token} />
                        <input type="hidden" name="adId" value={ad.id} />
                        <input type="hidden" name="decision" value="CHANGES_REQUESTED" />
                        <input
                          name="feedback"
                          className="input"
                          placeholder="What should we change?"
                          required
                        />
                        <button className="btn-outline shrink-0">Request changes</button>
                      </form>
                    </div>
                  )}
                  {ad.status === "CHANGES_REQUESTED" && ad.feedback && (
                    <p className="text-sm text-muted">
                      Your requested changes: <em>{ad.feedback}</em> — we&apos;re on it.
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        <footer className="border-t border-line pt-6 text-center text-xs text-muted">
          Powered by Field Force Media — We Build Marketing Systems That Grow Revenue.
        </footer>
      </main>
    </div>
  );
}
