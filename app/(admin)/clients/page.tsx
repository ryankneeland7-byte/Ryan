/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { db, type Client } from "@/lib/db";
import { createClient } from "@/app/actions";

export const dynamic = "force-dynamic";

export default function ClientsPage() {
  const clients = db()
    .prepare(
      `SELECT clients.*,
        (SELECT COUNT(*) FROM client_ads WHERE client_ads.clientId = clients.id) AS adCount
       FROM clients ORDER BY createdAt DESC`
    )
    .all() as (Client & { adCount: number })[];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-cream">Clients</h1>
        <p className="mt-1 text-sm text-muted">
          Each client gets a profile, AI ad remakes, and a private approval portal.
        </p>
      </div>

      <details className="card" open={clients.length === 0}>
        <summary className="cursor-pointer font-semibold text-gold">+ Add a new client</summary>
        <form action={createClient} className="mt-4 grid gap-4 md:grid-cols-2">
          <div>
            <label className="label">Company name</label>
            <input name="name" className="input" placeholder="e.g. Crystal Clear Window Washing" required />
          </div>
          <div>
            <label className="label">Industry</label>
            <input name="industry" className="input" placeholder="e.g. Window washing" />
          </div>
          <div>
            <label className="label">Location / service area</label>
            <input name="location" className="input" placeholder="e.g. Boise, ID + 30 miles" />
          </div>
          <div>
            <label className="label">Current offer</label>
            <input name="offer" className="input" placeholder="e.g. Free estimate + 10% off first clean" />
          </div>
          <div>
            <label className="label">Unique discounts</label>
            <input name="discounts" className="input" placeholder="e.g. Veteran & senior discount 15%" />
          </div>
          <div>
            <label className="label">Pricing</label>
            <input name="pricing" className="input" placeholder="e.g. Homes from $149, storefronts from $99/mo" />
          </div>
          <div className="md:col-span-2">
            <label className="label">Logo</label>
            <input type="file" name="logo" accept="image/*" className="input" />
          </div>
          <div className="md:col-span-2">
            <label className="label">Notes (anything else the AI should know)</label>
            <textarea name="notes" className="input min-h-20" placeholder="Family-owned since 2009, 5-star Google rating..." />
          </div>
          <div className="md:col-span-2">
            <button className="btn">Create client</button>
          </div>
        </form>
      </details>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {clients.map((client) => (
          <Link key={client.id} href={`/clients/${client.id}`} className="card transition hover:border-gold">
            <div className="flex items-center gap-4">
              {client.logoUrl ? (
                <img
                  src={client.logoUrl}
                  alt={client.name}
                  className="h-12 w-12 rounded-lg border border-line bg-panel2 object-contain p-1"
                />
              ) : (
                <div className="flex h-12 w-12 items-center justify-center rounded-lg border border-line bg-panel2 text-lg font-bold text-gold">
                  {client.name.charAt(0)}
                </div>
              )}
              <div className="min-w-0">
                <h3 className="truncate font-semibold text-cream">{client.name}</h3>
                <p className="truncate text-xs text-muted">
                  {[client.industry, client.location].filter(Boolean).join(" · ") || "No details yet"}
                </p>
                <p className="text-xs text-gold">{client.adCount} ads</p>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
