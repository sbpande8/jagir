export * from "./database";
export type { JSearchJob } from "@/lib/jsearch";

// News article shape
export interface NewsArticle {
  title: string;
  description: string;
  url: string;
  image: string | null;
  publishedAt: string;
  source: { name: string; url: string };
}

// Application status display config
export const STATUS_CONFIG: Record<
  string,
  { label: string; color: string; bg: string }
> = {
  applied: { label: "Applied", color: "text-blue-700", bg: "bg-blue-50" },
  recruiter_screen: {
    label: "Recruiter Screen",
    color: "text-orange-700",
    bg: "bg-orange-50",
  },
  interview_loop: {
    label: "Interview Loop",
    color: "text-purple-700",
    bg: "bg-purple-50",
  },
  offer: { label: "Offer", color: "text-green-700", bg: "bg-green-50" },
  rejection: { label: "Rejection", color: "text-red-700", bg: "bg-red-50" },
};
