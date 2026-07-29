import Anthropic from "@anthropic-ai/sdk";
import OpenAI from "openai";
import fs from "fs";
import path from "path";
import { newId, type Client, type LibraryAd } from "./db";

export function anthropicConfigured() {
  return !!process.env.ANTHROPIC_API_KEY;
}
export function openaiConfigured() {
  return !!process.env.OPENAI_API_KEY;
}

function clientBrief(client: Client) {
  return [
    `Company name: ${client.name}`,
    client.industry && `Industry: ${client.industry}`,
    client.location && `Location / service area: ${client.location}`,
    client.offer && `Current offer: ${client.offer}`,
    client.discounts && `Unique discounts: ${client.discounts}`,
    client.pricing && `Pricing: ${client.pricing}`,
    client.notes && `Additional notes: ${client.notes}`,
  ]
    .filter(Boolean)
    .join("\n");
}

// Rewrite a proven library ad script for a specific client using Claude.
export async function generateCopy(
  client: Client,
  libraryAd: LibraryAd
): Promise<string> {
  const anthropic = new Anthropic();

  const response = await anthropic.messages.create({
    model: "claude-opus-5",
    max_tokens: 16000,
    system: `You are the senior copywriter at Field Force Media, a marketing agency that generates leads for home service businesses (window washing, landscaping, lawn care, window replacement, etc). You remake proven, top-performing ad scripts for new clients. Keep the structure, hooks, pacing, and persuasion mechanics that made the original ad perform — only swap in the new client's business details, location, offer, discounts, and pricing. Match the original's tone and length. Output ONLY the finished ad script, no commentary, no preamble, no markdown headers.`,
    messages: [
      {
        role: "user",
        content: `Here is one of our top-performing ad scripts:\n\n---\n${libraryAd.content}\n---\n\nOriginal ad context: ${libraryAd.title}${libraryAd.industry ? ` (${libraryAd.industry})` : ""}${libraryAd.performance ? `\nWhy it performs: ${libraryAd.performance}` : ""}\n\nRemake this ad for the following client:\n\n${clientBrief(client)}\n\nProduce the remade ad script now.`,
      },
    ],
  });

  if (response.stop_reason === "refusal") {
    throw new Error("Claude declined to generate this copy. Try rewording the source ad.");
  }
  const text = response.content
    .filter((b) => b.type === "text")
    .map((b) => (b as { text: string }).text)
    .join("\n");
  return text.trim();
}

function saveGenerated(b64: string): string {
  const uploadsDir = path.join(process.cwd(), "public", "uploads");
  fs.mkdirSync(uploadsDir, { recursive: true });
  const filename = `ad-${newId()}.png`;
  fs.writeFileSync(path.join(uploadsDir, filename), Buffer.from(b64, "base64"));
  return `/uploads/${filename}`;
}

// Resolve a public URL like /uploads/x.png to the file on disk.
function publicFile(url: string): string | null {
  if (!url.startsWith("/")) return null;
  const p = path.join(process.cwd(), "public", url);
  return fs.existsSync(p) ? p : null;
}

function remakeBrief(client: Client, libraryAd: LibraryAd): string {
  return `Rebrand this proven ad graphic for a different company. Keep the exact same layout, composition, style, and visual structure that makes this ad perform — only swap the business details:
- Company name: ${client.name}
${client.industry ? `- Industry: ${client.industry}` : ""}
${client.location ? `- Location / service area: ${client.location}` : ""}
${client.offer ? `- Offer to feature: ${client.offer}` : ""}
${client.discounts ? `- Discount to highlight: ${client.discounts}` : ""}
${client.pricing ? `- Pricing: ${client.pricing}` : ""}
Replace any old company name, logo, phone number, pricing, or offer text with this company's details. Keep all text bold, readable, and correctly spelled. High contrast, suitable for Facebook/Instagram feed ads.${libraryAd.content ? `\nExtra notes about this ad: ${libraryAd.content}` : ""}`;
}

// Create the customized ad graphic for a client with OpenAI's GPT Image model.
// If the library ad has an uploaded image, we EDIT that actual graphic (keeping
// its proven layout, swapping in the client's details and logo). If not, we
// generate from the written description. Returns a public URL of the saved image.
export async function generateImage(
  client: Client,
  libraryAd: LibraryAd
): Promise<string> {
  const openai = new OpenAI();

  const sourcePath = publicFile(libraryAd.imageUrl);

  if (sourcePath) {
    // Edit the real uploaded graphic. Pass the client's logo as a second
    // image so it can be worked into the design.
    const images = [
      await OpenAI.toFile(fs.createReadStream(sourcePath), path.basename(sourcePath)),
    ];
    const logoPath = publicFile(client.logoUrl);
    if (logoPath) {
      images.push(
        await OpenAI.toFile(fs.createReadStream(logoPath), path.basename(logoPath))
      );
    }

    const result = await openai.images.edit({
      model: "gpt-image-1",
      image: images,
      prompt:
        remakeBrief(client, libraryAd) +
        (logoPath
          ? "\nThe second image provided is the new company's logo — place it where the original ad's logo/branding was."
          : ""),
      size: "1024x1024",
      quality: "high",
    });

    const b64 = result.data?.[0]?.b64_json;
    if (!b64) throw new Error("Image edit returned no image.");
    return saveGenerated(b64);
  }

  // No uploaded reference — generate from the description instead.
  const result = await openai.images.generate({
    model: "gpt-image-1",
    prompt: `Professional social media ad graphic for a home service business, based on this proven concept: ${libraryAd.title}. ${remakeBrief(client, libraryAd)}`,
    size: "1024x1024",
    quality: "high",
  });

  const b64 = result.data?.[0]?.b64_json;
  if (!b64) throw new Error("Image generation returned no image.");
  return saveGenerated(b64);
}
