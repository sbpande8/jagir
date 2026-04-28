export interface Country {
  name: string;
  code: string; // ISO 3166-1 alpha-2
  adzunaCode: string; // Adzuna country code (same as ISO for supported ones)
  flag: string;
}

// Adzuna-supported countries + common additions
export const COUNTRIES: Country[] = [
  { name: "Ireland", code: "IE", adzunaCode: "ie", flag: "🇮🇪" },
  { name: "United Kingdom", code: "GB", adzunaCode: "gb", flag: "🇬🇧" },
  { name: "United States", code: "US", adzunaCode: "us", flag: "🇺🇸" },
  { name: "Australia", code: "AU", adzunaCode: "au", flag: "🇦🇺" },
  { name: "Canada", code: "CA", adzunaCode: "ca", flag: "🇨🇦" },
  { name: "Germany", code: "DE", adzunaCode: "de", flag: "🇩🇪" },
  { name: "France", code: "FR", adzunaCode: "fr", flag: "🇫🇷" },
  { name: "Netherlands", code: "NL", adzunaCode: "nl", flag: "🇳🇱" },
  { name: "India", code: "IN", adzunaCode: "in", flag: "🇮🇳" },
  { name: "Singapore", code: "SG", adzunaCode: "sg", flag: "🇸🇬" },
  { name: "New Zealand", code: "NZ", adzunaCode: "nz", flag: "🇳🇿" },
  { name: "Brazil", code: "BR", adzunaCode: "br", flag: "🇧🇷" },
  { name: "Poland", code: "PL", adzunaCode: "pl", flag: "🇵🇱" },
  { name: "Belgium", code: "BE", adzunaCode: "be", flag: "🇧🇪" },
  { name: "Austria", code: "AT", adzunaCode: "at", flag: "🇦🇹" },
  { name: "Italy", code: "IT", adzunaCode: "it", flag: "🇮🇹" },
  { name: "Mexico", code: "MX", adzunaCode: "mx", flag: "🇲🇽" },
  { name: "South Africa", code: "ZA", adzunaCode: "za", flag: "🇿🇦" },
  { name: "Nepal", code: "NP", adzunaCode: "gb", flag: "🇳🇵" }, // fallback to gb
  { name: "Spain", code: "ES", adzunaCode: "gb", flag: "🇪🇸" }, // fallback to gb
  { name: "Portugal", code: "PT", adzunaCode: "gb", flag: "🇵🇹" }, // fallback to gb
  { name: "UAE", code: "AE", adzunaCode: "gb", flag: "🇦🇪" }, // fallback to gb
];

export const INDUSTRIES = [
  "Technology & Software",
  "Finance & Banking",
  "Healthcare & Medicine",
  "Marketing & Advertising",
  "Sales & Business Development",
  "Design & Creative",
  "Engineering (Non-Software)",
  "Education & Training",
  "Legal & Compliance",
  "Operations & Logistics",
  "Human Resources",
  "Data & Analytics",
  "Product Management",
  "Consulting",
  "Media & Journalism",
  "Non-Profit & Social Impact",
  "Retail & E-Commerce",
  "Construction & Real Estate",
  "Government & Public Sector",
  "Other",
];

export const EXPERIENCE_LEVELS = [
  { label: "Student / No experience", value: 0 },
  { label: "Less than 1 year", value: 0 },
  { label: "1–2 years", value: 1 },
  { label: "3–5 years", value: 3 },
  { label: "6–9 years", value: 6 },
  { label: "10+ years", value: 10 },
];
