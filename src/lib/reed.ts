export interface ReedJob {
  jobId: number;
  employerName: string;
  jobTitle: string;
  locationName: string;
  minimumSalary: number | null;
  maximumSalary: number | null;
  currency: string | null;
  date: string;
  jobDescription: string;
  jobUrl: string;
  expirationDate: string | null;
}

interface ReedResponse {
  results: ReedJob[];
  totalResults: number;
}

async function reedSearch(
  keywords: string,
  location: string | null | undefined,
  resultsToTake: number,
  credentials: string
): Promise<ReedJob[]> {
  const params = new URLSearchParams({
    keywords,
    resultsToTake: String(resultsToTake),
    resultsToSkip: "0",
  });
  if (location) params.set("locationName", location);

  const res = await fetch(
    `https://www.reed.co.uk/api/1.0/search?${params.toString()}`,
    {
      headers: { Authorization: `Basic ${credentials}`, Accept: "application/json" },
      cache: "no-store",
    }
  );
  if (!res.ok) {
    console.error("Reed API error:", res.status, await res.text());
    return [];
  }
  const data = (await res.json()) as ReedResponse;
  return data.results ?? [];
}

export async function searchReedJobs({
  titles,
  location,
  resultsToTake = 25,
}: {
  titles: string[];
  location?: string | null;
  resultsToTake?: number;
}): Promise<ReedJob[]> {
  const apiKey = process.env.REED_API_KEY;
  if (!apiKey || apiKey === "placeholder-reed-key") return [];

  const credentials = Buffer.from(`${apiKey}:`).toString("base64");

  // Search each title in parallel and merge
  const searches = titles.slice(0, 3).map((title) =>
    reedSearch(title, location, resultsToTake, credentials)
  );
  if (searches.length === 0) {
    searches.push(reedSearch("software engineer", location, resultsToTake, credentials));
  }

  const results = await Promise.all(searches);

  // Deduplicate by jobId
  const seen = new Set<number>();
  return results.flat().filter((job) => {
    if (seen.has(job.jobId)) return false;
    seen.add(job.jobId);
    return true;
  });
}
