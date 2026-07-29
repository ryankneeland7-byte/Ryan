"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import fs from "fs";
import path from "path";
import { db, newId, type Client, type LibraryAd } from "@/lib/db";
import { generateCopy, generateImage, anthropicConfigured, openaiConfigured } from "@/lib/ai";

// ---------- auth ----------

export async function login(formData: FormData) {
  const password = String(formData.get("password") ?? "");
  const expected = process.env.ADMIN_PASSWORD ?? "fieldforce";
  if (password !== expected) {
    redirect("/login?error=1");
  }
  const jar = await cookies();
  jar.set("ff_admin", "1", { httpOnly: true, maxAge: 60 * 60 * 24 * 30, path: "/" });
  redirect(String(formData.get("next") || "/"));
}

export async function logout() {
  const jar = await cookies();
  jar.delete("ff_admin");
  redirect("/login");
}

// ---------- helpers ----------

async function saveUpload(file: File | null): Promise<string> {
  if (!file || file.size === 0) return "";
  const uploadsDir = path.join(process.cwd(), "public", "uploads");
  fs.mkdirSync(uploadsDir, { recursive: true });
  const ext = path.extname(file.name) || ".png";
  const filename = `${newId()}${ext}`;
  const bytes = Buffer.from(await file.arrayBuffer());
  fs.writeFileSync(path.join(uploadsDir, filename), bytes);
  return `/uploads/${filename}`;
}

const s = (formData: FormData, key: string) => String(formData.get(key) ?? "").trim();

// ---------- clients ----------

export async function createClient(formData: FormData) {
  const logoUrl = await saveUpload(formData.get("logo") as File | null);
  const id = newId();
  db()
    .prepare(
      `INSERT INTO clients (id, name, industry, location, offer, discounts, pricing, logoUrl, notes, portalToken)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      id,
      s(formData, "name"),
      s(formData, "industry"),
      s(formData, "location"),
      s(formData, "offer"),
      s(formData, "discounts"),
      s(formData, "pricing"),
      logoUrl,
      s(formData, "notes"),
      newId()
    );
  revalidatePath("/clients");
  redirect(`/clients/${id}`);
}

export async function updateClient(formData: FormData) {
  const id = s(formData, "id");
  const logo = formData.get("logo") as File | null;
  const logoUrl = await saveUpload(logo);
  db()
    .prepare(
      `UPDATE clients SET name=?, industry=?, location=?, offer=?, discounts=?, pricing=?, notes=?
       ${logoUrl ? ", logoUrl=?" : ""} WHERE id=?`
    )
    .run(
      ...[
        s(formData, "name"),
        s(formData, "industry"),
        s(formData, "location"),
        s(formData, "offer"),
        s(formData, "discounts"),
        s(formData, "pricing"),
        s(formData, "notes"),
        ...(logoUrl ? [logoUrl] : []),
        id,
      ]
    );
  revalidatePath(`/clients/${id}`);
}

export async function connectMeta(formData: FormData) {
  const id = s(formData, "id");
  db()
    .prepare(`UPDATE clients SET metaAdAccount=?, metaToken=? WHERE id=?`)
    .run(s(formData, "metaAdAccount"), s(formData, "metaToken"), id);
  revalidatePath(`/clients/${id}`);
}

export async function deleteClient(formData: FormData) {
  db().prepare(`DELETE FROM clients WHERE id=?`).run(s(formData, "id"));
  revalidatePath("/clients");
  redirect("/clients");
}

// ---------- library ----------

export async function createLibraryAd(formData: FormData) {
  const imageUrl = await saveUpload(formData.get("image") as File | null);
  db()
    .prepare(
      `INSERT INTO library_ads (id, kind, title, industry, content, imageUrl, performance)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      newId(),
      s(formData, "kind"),
      s(formData, "title"),
      s(formData, "industry"),
      s(formData, "content"),
      imageUrl,
      s(formData, "performance")
    );
  revalidatePath("/library");
}

export async function deleteLibraryAd(formData: FormData) {
  db().prepare(`DELETE FROM library_ads WHERE id=?`).run(s(formData, "id"));
  revalidatePath("/library");
}

// ---------- remakes (client ads) ----------

export async function generateRemake(formData: FormData) {
  const clientId = s(formData, "clientId");
  const libraryAdId = s(formData, "libraryAdId");

  const client = db().prepare(`SELECT * FROM clients WHERE id=?`).get(clientId) as Client;
  const libraryAd = db().prepare(`SELECT * FROM library_ads WHERE id=?`).get(libraryAdId) as LibraryAd;
  if (!client || !libraryAd) throw new Error("Client or library ad not found");

  const id = newId();
  let copy = "";
  let imageUrl = "";
  let error = "";

  try {
    if (libraryAd.kind === "SCRIPT") {
      if (!anthropicConfigured()) {
        error = "Claude API key not set. Add ANTHROPIC_API_KEY to .env to generate copy.";
      } else {
        copy = await generateCopy(client, libraryAd);
      }
    } else {
      if (!openaiConfigured()) {
        error = "OpenAI API key not set. Add OPENAI_API_KEY to .env to generate graphics.";
      } else {
        imageUrl = await generateImage(client, libraryAd);
        if (anthropicConfigured()) {
          copy = await generateCopy(client, libraryAd);
        }
      }
    }
  } catch (e) {
    error = e instanceof Error ? e.message : "Generation failed";
  }

  db()
    .prepare(
      `INSERT INTO client_ads (id, clientId, libraryAdId, kind, title, copy, imageUrl, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'DRAFT')`
    )
    .run(
      id,
      clientId,
      libraryAdId,
      libraryAd.kind,
      `${libraryAd.title} — ${client.name}`,
      copy || (error ? `[Not generated yet] ${error}` : ""),
      imageUrl
    );

  revalidatePath(`/clients/${clientId}`);
}

export async function updateClientAd(formData: FormData) {
  const id = s(formData, "id");
  const clientId = s(formData, "clientId");
  db()
    .prepare(`UPDATE client_ads SET title=?, copy=?, updatedAt=datetime('now') WHERE id=?`)
    .run(s(formData, "title"), s(formData, "copy"), id);
  revalidatePath(`/clients/${clientId}`);
}

export async function setAdStatus(formData: FormData) {
  const id = s(formData, "id");
  const clientId = s(formData, "clientId");
  db()
    .prepare(`UPDATE client_ads SET status=?, updatedAt=datetime('now') WHERE id=?`)
    .run(s(formData, "status"), id);
  revalidatePath(`/clients/${clientId}`);
}

export async function deleteClientAd(formData: FormData) {
  const clientId = s(formData, "clientId");
  db().prepare(`DELETE FROM client_ads WHERE id=?`).run(s(formData, "id"));
  revalidatePath(`/clients/${clientId}`);
}

// ---------- client portal actions (token-authenticated) ----------

export async function portalRespond(formData: FormData) {
  const token = s(formData, "token");
  const adId = s(formData, "adId");
  const decision = s(formData, "decision"); // APPROVED | CHANGES_REQUESTED
  const feedback = s(formData, "feedback");

  const client = db().prepare(`SELECT * FROM clients WHERE portalToken=?`).get(token) as
    | Client
    | undefined;
  if (!client) throw new Error("Invalid portal link");
  if (decision !== "APPROVED" && decision !== "CHANGES_REQUESTED") throw new Error("Bad decision");

  db()
    .prepare(
      `UPDATE client_ads SET status=?, feedback=?, updatedAt=datetime('now') WHERE id=? AND clientId=? AND status IN ('SENT','APPROVED','CHANGES_REQUESTED')`
    )
    .run(decision, feedback, adId, client.id);

  revalidatePath(`/portal/${token}`);
}
