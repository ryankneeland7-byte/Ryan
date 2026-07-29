import type { Client } from "./db";

export type MetaInsights = {
  connected: boolean;
  demo: boolean;
  totalLeads: number;
  costPerLead: number;
  spend: number;
  impressions: number;
  runningAds: { name: string; status: string; leads: number; costPerLead: number }[];
  topAds: { name: string; leads: number; costPerLead: number }[];
  error?: string;
};

const DEMO: MetaInsights = {
  connected: false,
  demo: true,
  totalLeads: 147,
  costPerLead: 12.4,
  spend: 1822.8,
  impressions: 96500,
  runningAds: [
    { name: "Spring Special — Video Hook", status: "ACTIVE", leads: 41, costPerLead: 9.85 },
    { name: "Before/After Carousel", status: "ACTIVE", leads: 28, costPerLead: 13.2 },
    { name: "Neighborhood Offer", status: "ACTIVE", leads: 17, costPerLead: 15.6 },
  ],
  topAds: [
    { name: "Spring Special — Video Hook", leads: 41, costPerLead: 9.85 },
    { name: "Free Estimate — Testimonial", leads: 35, costPerLead: 10.9 },
    { name: "Before/After Carousel", leads: 28, costPerLead: 13.2 },
  ],
};

// Pull live insights from the Meta Marketing API when the client has an
// ad account + access token connected; otherwise return demo data so the
// dashboard is always presentable.
export async function getInsights(client: Client): Promise<MetaInsights> {
  if (!client.metaAdAccount || !client.metaToken) return DEMO;

  const account = client.metaAdAccount.startsWith("act_")
    ? client.metaAdAccount
    : `act_${client.metaAdAccount}`;
  const base = "https://graph.facebook.com/v21.0";
  const token = client.metaToken;

  try {
    const insightsRes = await fetch(
      `${base}/${account}/insights?fields=spend,impressions,actions,cost_per_action_type&date_preset=last_30d&access_token=${encodeURIComponent(token)}`,
      { next: { revalidate: 300 } }
    );
    const insightsJson = await insightsRes.json();
    if (insightsJson.error) throw new Error(insightsJson.error.message);

    const row = insightsJson.data?.[0] ?? {};
    const leadAction = (row.actions ?? []).find((a: { action_type: string }) => a.action_type === "lead");
    const leadCost = (row.cost_per_action_type ?? []).find(
      (a: { action_type: string }) => a.action_type === "lead"
    );

    const adsRes = await fetch(
      `${base}/${account}/ads?fields=name,effective_status,insights.date_preset(last_30d){actions,cost_per_action_type}&limit=25&access_token=${encodeURIComponent(token)}`,
      { next: { revalidate: 300 } }
    );
    const adsJson = await adsRes.json();
    if (adsJson.error) throw new Error(adsJson.error.message);

    const ads = (adsJson.data ?? []).map(
      (ad: {
        name: string;
        effective_status: string;
        insights?: { data?: { actions?: { action_type: string; value: string }[]; cost_per_action_type?: { action_type: string; value: string }[] }[] };
      }) => {
        const ins = ad.insights?.data?.[0];
        const leads = Number(ins?.actions?.find((a) => a.action_type === "lead")?.value ?? 0);
        const cpl = Number(ins?.cost_per_action_type?.find((a) => a.action_type === "lead")?.value ?? 0);
        return { name: ad.name, status: ad.effective_status, leads, costPerLead: cpl };
      }
    );

    return {
      connected: true,
      demo: false,
      totalLeads: Number(leadAction?.value ?? 0),
      costPerLead: Number(leadCost?.value ?? 0),
      spend: Number(row.spend ?? 0),
      impressions: Number(row.impressions ?? 0),
      runningAds: ads.filter((a: { status: string }) => a.status === "ACTIVE"),
      topAds: [...ads].sort((a, b) => b.leads - a.leads).slice(0, 5),
    };
  } catch (e) {
    return { ...DEMO, error: e instanceof Error ? e.message : "Could not reach Meta" };
  }
}
