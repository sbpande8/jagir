export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type ApplicationStatus =
  | "applied"
  | "recruiter_screen"
  | "interview_loop"
  | "offer"
  | "rejection";

export type EducationLevel =
  | "high_school"
  | "associate"
  | "bachelor"
  | "master"
  | "phd"
  | "other";

// ── Row types (what comes back from SELECT) ──────────────────────
export interface ProfileRow {
  id: string;
  email: string;
  first_name: string | null;
  last_name: string | null;
  avatar_url: string | null;
  country: string | null;
  country_code: string | null;
  city: string | null;
  industry: string | null;
  job_titles: string[] | null;
  education_level: EducationLevel | null;
  years_experience: number | null;
  salary_min: number | null;
  salary_max: number | null;
  salary_currency: string;
  cv_url: string | null;
  cv_text: string | null;
  cv_extracted_data: Json | null;
  onboarding_completed: boolean;
  onboarding_step: string;
  created_at: string;
  updated_at: string;
}

export interface ApplicationRow {
  id: string;
  user_id: string;
  job_id: string | null;
  job_title: string;
  company_name: string;
  job_url: string | null;
  job_location: string | null;
  salary_shown: string | null;
  status: ApplicationStatus;
  applied_date: string;
  notes: string | null;
  tailored_cv_url: string | null;
  next_interview_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface SavedJobRow {
  id: string;
  user_id: string;
  job_id: string;
  job_data: Json;
  saved_at: string;
}

export interface QuoteRow {
  id: string;
  text: string;
  author: string;
  created_at: string;
}

// ── Insert / Update types ────────────────────────────────────────
export interface ProfileInsert {
  id: string;
  email: string;
  first_name?: string | null;
  last_name?: string | null;
  avatar_url?: string | null;
  country?: string | null;
  country_code?: string | null;
  city?: string | null;
  industry?: string | null;
  job_titles?: string[] | null;
  education_level?: EducationLevel | null;
  years_experience?: number | null;
  salary_min?: number | null;
  salary_max?: number | null;
  salary_currency?: string;
  cv_url?: string | null;
  cv_text?: string | null;
  cv_extracted_data?: Json | null;
  onboarding_completed?: boolean;
  onboarding_step?: string;
}

export type ProfileUpdate = Partial<Omit<ProfileInsert, "id">>;

export interface ApplicationInsert {
  user_id: string;
  job_title: string;
  company_name: string;
  job_id?: string | null;
  job_url?: string | null;
  job_location?: string | null;
  salary_shown?: string | null;
  status?: ApplicationStatus;
  applied_date?: string;
  notes?: string | null;
  tailored_cv_url?: string | null;
  next_interview_at?: string | null;
}

export type ApplicationUpdate = Partial<Omit<ApplicationInsert, "user_id">>;

// ── Database schema (used by Supabase client generics) ───────────
export interface Database {
  public: {
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Tables: {
      profiles: {
        Row: ProfileRow;
        Insert: ProfileInsert;
        Update: ProfileUpdate;
      };
      applications: {
        Row: ApplicationRow;
        Insert: ApplicationInsert;
        Update: ApplicationUpdate;
      };
      saved_jobs: {
        Row: SavedJobRow;
        Insert: {
          user_id: string;
          job_id: string;
          job_data: Json;
        };
        Update: never;
      };
      quotes: {
        Row: QuoteRow;
        Insert: { text: string; author: string };
        Update: never;
      };
    };
  };
}

// Convenience aliases
export type Profile = ProfileRow;
export type Application = ApplicationRow;
export type SavedJob = SavedJobRow;
export type Quote = QuoteRow;
