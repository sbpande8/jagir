export interface JoobleJob {
  id: number;
  title: string;
  location: string;
  snippet: string;
  salary: string;
  source: string;
  type: string;
  link: string;
  company: string;
  updated: string;
}

interface JoobleResponse {
  totalCount: number;
  jobs: JoobleJob[];
}

// Map ISO country codes to Jooble-friendly country name strings
const COUNTRY_NAMES: Record<string, string> = {
  IE: "Ireland", GB: "United Kingdom", US: "United States",
  AU: "Australia", CA: "Canada", DE: "Germany", FR: "France",
  NL: "Netherlands", IN: "India", SG: "Singapore", NZ: "New Zealand",
  BR: "Brazil", PL: "Poland", BE: "Belgium", AT: "Austria",
  IT: "Italy", MX: "Mexico", ZA: "South Africa", ES: "Spain",
  PT: "Portugal", AE: "UAE", NP: "Nepal",
};

export async function searchJoobleJobs({
  titles,
  country,
  city,
  resultsOnPage = 20,
}: {
  titles: string[];
  country: string;
  city?: string | null;
  resultsOnPage?: number;
}): Promise<JoobleJob[]> {
  const apiKey = process.env.JOOBLE_API_KEY;
  if (!apiKey || apiKey === "placeholder-jooble-key") return [];

  // Jooble supports space-separated keywords — use up to 3 titles
  const keywords = titles.slice(0, 3).join(" ") || "software engineer";
  const countryName = COUNTRY_NAMES[country.toUpperCase()] ?? "";
  const location = city && countryName
    ? `${city}, ${countryName}`
    : countryName || city || "";

  const res = await fetch(`https://jooble.org/api/${apiKey}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ keywords, location, resultsOnPage, page: 1 }),
    cache: "no-store",
  });

  if (!res.ok) {
    console.error("Jooble API error:", res.status, await res.text());
    return [];
  }

  const data = (await res.json()) as JoobleResponse;
  return data.jobs ?? [];
}
