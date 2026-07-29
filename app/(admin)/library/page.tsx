/* eslint-disable @next/next/no-img-element */
import { db, type LibraryAd } from "@/lib/db";
import { createLibraryAd, deleteLibraryAd } from "@/app/actions";

export const dynamic = "force-dynamic";

export default function LibraryPage() {
  const ads = db()
    .prepare(`SELECT * FROM library_ads ORDER BY createdAt DESC`)
    .all() as LibraryAd[];
  const scripts = ads.filter((a) => a.kind === "SCRIPT");
  const graphics = ads.filter((a) => a.kind === "GRAPHIC");

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-cream">Ad Library</h1>
        <p className="mt-1 text-sm text-muted">
          Your proven, top-performing ads. These are the templates the AI remakes for new clients.
        </p>
      </div>

      <details className="card" open={ads.length === 0}>
        <summary className="cursor-pointer font-semibold text-gold">+ Add an ad to the library</summary>
        <form action={createLibraryAd} className="mt-4 grid gap-4 md:grid-cols-2">
          <div>
            <label className="label">Type</label>
            <select name="kind" className="input">
              <option value="SCRIPT">Ad script (copy / video script)</option>
              <option value="GRAPHIC">Graphic ad (image)</option>
            </select>
          </div>
          <div>
            <label className="label">Title</label>
            <input name="title" className="input" placeholder="e.g. Spring Special — Video Hook" required />
          </div>
          <div>
            <label className="label">Industry (optional)</label>
            <input name="industry" className="input" placeholder="e.g. Window washing" />
          </div>
          <div>
            <label className="label">Why it performs (optional)</label>
            <input name="performance" className="input" placeholder="e.g. $8 CPL over 3 months, strong hook" />
          </div>
          <div className="md:col-span-2">
            <label className="label">Ad image (for graphic ads — upload the actual graphic)</label>
            <input type="file" name="image" accept="image/*" className="input" />
            <p className="mt-1 text-xs text-muted">
              Upload the real proven ad. When you remake it for a client, the AI edits this exact
              image — same layout and style, new company name, offer, and logo.
            </p>
          </div>
          <div className="md:col-span-2">
            <label className="label">Script / notes</label>
            <textarea
              name="content"
              className="input min-h-40"
              placeholder="For scripts: paste the full ad script. For graphic ads: optional notes for the AI (e.g. 'keep the red banner, phone number goes bottom-right')."
            />
          </div>
          <div className="md:col-span-2">
            <button className="btn">Add to library</button>
          </div>
        </form>
      </details>

      {[
        { title: "Top-performing scripts", list: scripts },
        { title: "Proven graphic ads", list: graphics },
      ].map((section) => (
        <div key={section.title}>
          <h2 className="mb-3 font-semibold text-cream">
            {section.title} <span className="text-muted">({section.list.length})</span>
          </h2>
          {section.list.length === 0 ? (
            <p className="text-sm text-muted">None yet.</p>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {section.list.map((ad) => (
                <div key={ad.id} className="card">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-semibold text-cream">{ad.title}</h3>
                      <p className="text-xs text-muted">
                        {ad.industry || "Any industry"}
                        {ad.performance && ` · ${ad.performance}`}
                      </p>
                    </div>
                    <form action={deleteLibraryAd}>
                      <input type="hidden" name="id" value={ad.id} />
                      <button className="text-xs text-muted hover:text-red-400 cursor-pointer">Delete</button>
                    </form>
                  </div>
                  {ad.imageUrl && (
                    <img
                      src={ad.imageUrl}
                      alt={ad.title}
                      className="mt-3 max-h-56 rounded-lg border border-line object-contain"
                    />
                  )}
                  {ad.content && (
                    <pre className="mt-3 max-h-40 overflow-y-auto whitespace-pre-wrap rounded-lg bg-panel2 p-3 text-xs text-cream/80">
                      {ad.content}
                    </pre>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
