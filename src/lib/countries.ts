export interface Country {
  name: string;
  code: string; // ISO 3166-1 alpha-2
  adzunaCode: string;
  flag: string;
}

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
  { name: "Nepal", code: "NP", adzunaCode: "gb", flag: "🇳🇵" },
  { name: "Spain", code: "ES", adzunaCode: "gb", flag: "🇪🇸" },
  { name: "Portugal", code: "PT", adzunaCode: "gb", flag: "🇵🇹" },
  { name: "UAE", code: "AE", adzunaCode: "gb", flag: "🇦🇪" },
];

// Major cities per country — used in onboarding & settings city picker
export const CITIES_BY_COUNTRY: Record<string, string[]> = {
  IE: ["Dublin", "Cork", "Limerick", "Galway", "Waterford", "Kilkenny", "Sligo", "Drogheda", "Dundalk", "Athlone"],
  GB: ["London", "Manchester", "Birmingham", "Edinburgh", "Glasgow", "Leeds", "Bristol", "Liverpool", "Newcastle", "Sheffield", "Cambridge", "Oxford"],
  US: ["New York", "San Francisco", "Los Angeles", "Chicago", "Austin", "Seattle", "Boston", "Denver", "Atlanta", "Miami", "Washington DC", "Dallas"],
  AU: ["Sydney", "Melbourne", "Brisbane", "Perth", "Adelaide", "Canberra", "Gold Coast", "Hobart"],
  CA: ["Toronto", "Vancouver", "Montreal", "Calgary", "Ottawa", "Edmonton", "Winnipeg", "Quebec City"],
  DE: ["Berlin", "Munich", "Hamburg", "Frankfurt", "Cologne", "Stuttgart", "Düsseldorf", "Leipzig"],
  FR: ["Paris", "Lyon", "Marseille", "Toulouse", "Nice", "Nantes", "Bordeaux", "Lille"],
  NL: ["Amsterdam", "Rotterdam", "The Hague", "Utrecht", "Eindhoven", "Groningen", "Tilburg"],
  IN: ["Bangalore", "Mumbai", "Delhi", "Hyderabad", "Chennai", "Pune", "Kolkata", "Ahmedabad"],
  SG: ["Singapore"],
  NZ: ["Auckland", "Wellington", "Christchurch", "Hamilton", "Dunedin", "Tauranga"],
  BR: ["São Paulo", "Rio de Janeiro", "Brasília", "Curitiba", "Porto Alegre", "Belo Horizonte"],
  PL: ["Warsaw", "Kraków", "Wrocław", "Poznań", "Gdańsk", "Łódź"],
  BE: ["Brussels", "Antwerp", "Ghent", "Bruges", "Liège", "Leuven"],
  AT: ["Vienna", "Graz", "Linz", "Salzburg", "Innsbruck"],
  IT: ["Milan", "Rome", "Turin", "Naples", "Florence", "Bologna", "Venice"],
  MX: ["Mexico City", "Guadalajara", "Monterrey", "Tijuana", "Puebla", "Cancún"],
  ZA: ["Johannesburg", "Cape Town", "Durban", "Pretoria", "Port Elizabeth"],
  NP: ["Kathmandu", "Pokhara", "Lalitpur", "Bhaktapur", "Biratnagar"],
  ES: ["Madrid", "Barcelona", "Valencia", "Seville", "Bilbao", "Málaga"],
  PT: ["Lisbon", "Porto", "Braga", "Coimbra", "Funchal", "Faro"],
  AE: ["Dubai", "Abu Dhabi", "Sharjah", "Ajman", "Ras Al Khaimah"],
};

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
