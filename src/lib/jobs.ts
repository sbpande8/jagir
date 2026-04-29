import type { JSearchJob } from "./jsearch";
import type { ReedJob } from "./reed";
import type { JoobleJob } from "./jooble";

// Normalised job shape used by UI components
export interface NormalisedJob {
  id: string;
  title: string;
  company: string;
  location: string;
  salaryText: string | null;
  applyUrl: string;
  postedAt: string | null;
  description: string;
  source: "reed" | "jsearch" | "jooble";
  logoUrl: string | null;
}

export function normaliseJSearch(job: JSearchJob): NormalisedJob {
  const { job_min_salary: min, job_max_salary: max, job_salary_currency: cur, job_salary_period: period } = job;
  let salaryText: string | null = null;
  if (min || max) {
    const sym = cur === "USD" ? "$" : cur === "EUR" ? "€" : cur === "GBP" ? "£" : (cur ?? "");
    const fmt = (n: number) => n >= 1000 ? `${Math.round(n / 1000)}k` : String(n);
    const range = min && max ? `${sym}${fmt(min)}–${fmt(max)}` : min ? `${sym}${fmt(min)}+` : null;
    const per = period === "YEAR" ? "/yr" : period === "MONTH" ? "/mo" : period === "HOUR" ? "/hr" : "";
    salaryText = range ? `${range}${per}` : null;
  }
  return {
    id: job.job_id,
    title: job.job_title,
    company: job.employer_name,
    location: [job.job_city, job.job_country].filter(Boolean).join(", "),
    salaryText,
    applyUrl: job.job_apply_link,
    postedAt: job.job_posted_at_datetime_utc,
    description: job.job_description?.replace(/<[^>]+>/g, "").slice(0, 200) ?? "",
    source: "jsearch",
    logoUrl: job.employer_logo,
  };
}

// Reed sometimes returns raw postcodes (e.g. "MK58PJ") as locationName — clean those up
function cleanReedLocation(loc: string): string {
  // Matches UK postcodes like "MK58PJ", "SW1A1AA", "EC1A 1BB"
  if (/^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/i.test(loc.trim())) return "";
  // Matches Irish Eircodes like "D01F5P2", "A65 F4E2"
  if (/^[A-Z]\d{2}\s*[A-Z\d]{4}$/i.test(loc.trim())) return "";
  return loc;
}

export function normaliseReed(job: ReedJob): NormalisedJob {
  let salaryText: string | null = null;
  if (job.minimumSalary || job.maximumSalary) {
    const sym = job.currency === "EUR" ? "€" : "£";
    const fmt = (n: number) => n >= 1000 ? `${Math.round(n / 1000)}k` : String(n);
    salaryText = job.minimumSalary && job.maximumSalary
      ? `${sym}${fmt(job.minimumSalary)}–${fmt(job.maximumSalary)}`
      : job.minimumSalary ? `${sym}${fmt(job.minimumSalary)}+` : null;
  }
  return {
    id: String(job.jobId),
    title: job.jobTitle,
    company: job.employerName,
    location: cleanReedLocation(job.locationName),
    salaryText,
    applyUrl: job.jobUrl,
    postedAt: job.date,
    description: job.jobDescription?.replace(/<[^>]+>/g, "").slice(0, 200) ?? "",
    source: "reed",
    logoUrl: null,
  };
}

export function normaliseJooble(job: JoobleJob): NormalisedJob {
  return {
    id: String(job.id),
    title: job.title,
    company: job.company || job.source || "",
    location: job.location,
    salaryText: job.salary || null,
    applyUrl: job.link,
    postedAt: job.updated || null,
    description: job.snippet.replace(/&nbsp;|<\/?b>/g, "").replace(/&amp;/g, "&").slice(0, 200),
    source: "jooble",
    logoUrl: null,
  };
}

export function normaliseJobs(jobs: (JSearchJob | ReedJob)[], source: "reed" | "jsearch"): NormalisedJob[] {
  if (source === "reed") return (jobs as ReedJob[]).map(normaliseReed);
  return (jobs as JSearchJob[]).map(normaliseJSearch);
}
