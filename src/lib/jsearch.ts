export interface JSearchJob {
  job_id: string;
  employer_name: string;
  employer_logo: string | null;
  job_publisher: string; // "LinkedIn", "Indeed", "Glassdoor", etc.
  job_title: string;
  job_apply_link: string;
  job_description: string;
  job_city: string | null;
  job_state: string | null;
  job_country: string | null;
  job_employment_type: string | null; // "FULLTIME", "PARTTIME", etc.
  job_posted_at_datetime_utc: string | null;
  job_min_salary: number | null;
  job_max_salary: number | null;
  job_salary_currency: string | null;
  job_salary_period: string | null;
}

interface JSearchResponse {
  status: string;
  data: JSearchJob[];
}

export async function searchJobs({
  titles,
  country,
  city,
  page = 1,
  perPage = 10,
}: {
  titles: string[];
  country?: string | null;
  city?: string | null;
  page?: number;
  perPage?: number;
}): Promise<JSearchJob[]> {
  const apiKey = process.env.RAPIDAPI_KEY;
  if (!apiKey || apiKey === "placeholder-rapidapi-key") return [];

  // JSearch only returns results for bare title queries — location in query string yields 0 results
  const role = titles.slice(0, 2).join(" OR ") || "software engineer";
  const query = role;

  const params = new URLSearchParams({
    query,
    page: String(page),
    num_pages: "1",
    results_per_page: String(perPage),
  });

  const res = await fetch(
    `https://jsearch.p.rapidapi.com/search?${params.toString()}`,
    {
      headers: {
        "X-RapidAPI-Key": apiKey,
        "X-RapidAPI-Host": "jsearch.p.rapidapi.com",
      },
      cache: "no-store",
    }
  );

  if (!res.ok) {
    console.error("JSearch error:", res.status, await res.text());
    return [];
  }

  const data = (await res.json()) as JSearchResponse;
  return data.data ?? [];
}
