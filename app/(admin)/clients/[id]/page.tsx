/* eslint-disable @next/next/no-img-element */
import { notFound } from "next/navigation";
import { db, type Client, type ClientAd, type LibraryAd } from "@/lib/db";
import {
  updateClient,
  deleteClient,
  connectMeta,
  generateRemake,
  updateClientAd,
  setAdStatus,
  deleteClientAd,
} from "@/app/actions";
import StatusBadge from "@/components/StatusBadge";

export const dynamic = "force-dynamic";

export default async function ClientPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const client = db().prepare(`SELECT * FROM clients WHERE id=?`).get(id) as Client | undefined;
  if (!client) notFound();

  const ads = db()
    .prepare(`SELECT * FROM client_ads WHERE clientId=? ORDER BY createdAt DESC`)
    .all(id) as ClientAd[];
  const library = db()
    .prepare(`SELECT * FROM library_ads ORDER BY createdAt DESC`)
    .all() as LibraryAd[];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center gap-4">
        {client.logoUrl ? (
          <img
            src={client.logoUrl}
            alt={client.name}
            className="h-16 w-16 rounded-xl border border-line bg-panel2 object-contain p-1"
          />
        ) : (
          <div className="flex h-16 w-16 items-center justify-center rounded-xl border border-line bg-panel2 text-2xl font-bold text-gold">
            {client.name.charAt(0)}
          </div>
        )}
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-bold text-cream">{client.name}</h1>
          <p className="text-sm text-muted">
            {[client.industry, client.location].filter(Boolean).join(" · ")}
          </p>
        </div>
      </div>

      {/* Client portal link */}
      <div className="card">
        <h2 className="font-semibold text-cream">Client portal link</h2>
        <p className="mt-1 text-sm text-muted">
          Share this private link with {client.name}. They&apos;ll see ads you&apos;ve sent for
          approval plus their live Meta insights — no login needed.
        </p>
        <code className="mt-3 block overflow-x-auto rounded-lg bg-panel2 p-3 text-xs text-gold">
          /portal/{client.portalToken}
        </code>
      </div>

      {/* Generate a remake */}
      <div className="card">
        <h2 className="font-semibold text-cream">Generate an ad remake</h2>
        <p className="mt-1 text-sm text-muted">
          Pick a proven ad from the library — Claude rewrites the copy, and for graphic ads the AI
          edits your uploaded graphic directly: same proven layout, with {client.name}&apos;s name,
          offer, pricing, and logo swapped in.
        </p>
        {library.length === 0 ? (
          <p className="mt-3 text-sm text-gold">Add ads to your library first.</p>
        ) : (
          <form action={generateRemake} className="mt-4 flex flex-wrap items-end gap-3">
            <input type="hidden" name="clientId" value={client.id} />
            <div className="min-w-64 flex-1">
              <label className="label">Library ad</label>
              <select name="libraryAdId" className="input">
                {library.map((ad) => (
                  <option key={ad.id} value={ad.id}>
                    {ad.kind === "SCRIPT" ? "📝" : "🖼️"} {ad.title}
                    {ad.industry ? ` (${ad.industry})` : ""}
                  </option>
                ))}
              </select>
            </div>
            <button className="btn">Generate remake</button>
          </form>
        )}
      </div>

      {/* Ads for this client */}
      <div className="space-y-4">
        <h2 className="font-semibold text-cream">
          Ads for {client.name} <span className="text-muted">({ads.length})</span>
        </h2>
        {ads.length === 0 && (
          <p className="text-sm text-muted">No ads yet — generate one above.</p>
        )}
        {ads.map((ad) => (
          <div key={ad.id} className="card space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <StatusBadge status={ad.status} />
              <div className="flex items-center gap-2">
                {ad.status === "DRAFT" && (
                  <form action={setAdStatus}>
                    <input type="hidden" name="id" value={ad.id} />
                    <input type="hidden" name="clientId" value={client.id} />
                    <input type="hidden" name="status" value="SENT" />
                    <button className="btn">Send to client</button>
                  </form>
                )}
                {ad.status !== "DRAFT" && (
                  <form action={setAdStatus}>
                    <input type="hidden" name="id" value={ad.id} />
                    <input type="hidden" name="clientId" value={client.id} />
                    <input type="hidden" name="status" value="DRAFT" />
                    <button className="btn-outline">Pull back to draft</button>
                  </form>
                )}
                <form action={deleteClientAd}>
                  <input type="hidden" name="id" value={ad.id} />
                  <input type="hidden" name="clientId" value={client.id} />
                  <button className="text-xs text-muted hover:text-red-400 cursor-pointer">Delete</button>
                </form>
              </div>
            </div>

            {ad.feedback && (
              <div className="rounded-lg border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-300">
                <strong>Client feedback:</strong> {ad.feedback}
              </div>
            )}

            {ad.imageUrl && (
              <img
                src={ad.imageUrl}
                alt={ad.title}
                className="max-h-96 rounded-lg border border-line object-contain"
              />
            )}

            <form action={updateClientAd} className="space-y-3">
              <input type="hidden" name="id" value={ad.id} />
              <input type="hidden" name="clientId" value={client.id} />
              <div>
                <label className="label">Title</label>
                <input name="title" defaultValue={ad.title} className="input" />
              </div>
              <div>
                <label className="label">Ad copy / script</label>
                <textarea name="copy" defaultValue={ad.copy} className="input min-h-40 font-mono text-xs" />
              </div>
              <button className="btn-outline">Save edits</button>
            </form>
          </div>
        ))}
      </div>

      {/* Meta connection */}
      <div className="card">
        <h2 className="font-semibold text-cream">Meta ad account</h2>
        <p className="mt-1 text-sm text-muted">
          Connect {client.name}&apos;s Meta ad account so their portal shows live cost per lead,
          total leads, and running ads. Until connected, the portal shows sample data.
        </p>
        <form action={connectMeta} className="mt-4 grid gap-4 md:grid-cols-2">
          <input type="hidden" name="id" value={client.id} />
          <div>
            <label className="label">Ad account ID</label>
            <input
              name="metaAdAccount"
              defaultValue={client.metaAdAccount}
              className="input"
              placeholder="act_1234567890"
            />
          </div>
          <div>
            <label className="label">Access token</label>
            <input
              name="metaToken"
              defaultValue={client.metaToken}
              className="input"
              placeholder="System user access token"
            />
          </div>
          <div className="md:col-span-2">
            <button className="btn-outline">
              {client.metaAdAccount ? "Update connection" : "Connect Meta"}
            </button>
            {client.metaAdAccount && client.metaToken && (
              <span className="ml-3 text-xs text-green-400">Connected</span>
            )}
          </div>
        </form>
      </div>

      {/* Edit client info */}
      <details className="card">
        <summary className="cursor-pointer font-semibold text-gold">Edit client info</summary>
        <form action={updateClient} className="mt-4 grid gap-4 md:grid-cols-2">
          <input type="hidden" name="id" value={client.id} />
          <div>
            <label className="label">Company name</label>
            <input name="name" defaultValue={client.name} className="input" required />
          </div>
          <div>
            <label className="label">Industry</label>
            <input name="industry" defaultValue={client.industry} className="input" />
          </div>
          <div>
            <label className="label">Location / service area</label>
            <input name="location" defaultValue={client.location} className="input" />
          </div>
          <div>
            <label className="label">Current offer</label>
            <input name="offer" defaultValue={client.offer} className="input" />
          </div>
          <div>
            <label className="label">Unique discounts</label>
            <input name="discounts" defaultValue={client.discounts} className="input" />
          </div>
          <div>
            <label className="label">Pricing</label>
            <input name="pricing" defaultValue={client.pricing} className="input" />
          </div>
          <div className="md:col-span-2">
            <label className="label">Replace logo</label>
            <input type="file" name="logo" accept="image/*" className="input" />
          </div>
          <div className="md:col-span-2">
            <label className="label">Notes</label>
            <textarea name="notes" defaultValue={client.notes} className="input min-h-20" />
          </div>
          <div className="md:col-span-2 flex items-center justify-between">
            <button className="btn">Save changes</button>
          </div>
        </form>
        <form action={deleteClient} className="mt-4 border-t border-line pt-4">
          <input type="hidden" name="id" value={client.id} />
          <button className="text-xs text-red-400 hover:underline cursor-pointer">
            Delete this client and all their ads
          </button>
        </form>
      </details>
    </div>
  );
}
