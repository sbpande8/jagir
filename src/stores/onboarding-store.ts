import { create } from "zustand";

export interface OnboardingData {
  // Step 1
  country: string;
  countryCode: string;
  city: string;
  industry: string;
  jobTitles: string[];
  // Step 2
  yearsExperience: number | null;
  // Step 3 (optional)
  cvFile: File | null;
}

interface OnboardingStore {
  step: number;
  data: OnboardingData;
  setStep: (step: number) => void;
  updateData: (patch: Partial<OnboardingData>) => void;
  reset: () => void;
}

const initialData: OnboardingData = {
  country: "",
  countryCode: "",
  city: "",
  industry: "",
  jobTitles: [],
  yearsExperience: null,
  cvFile: null,
};

export const useOnboardingStore = create<OnboardingStore>((set) => ({
  step: 1,
  data: initialData,
  setStep: (step) => set({ step }),
  updateData: (patch) =>
    set((state) => ({ data: { ...state.data, ...patch } })),
  reset: () => set({ step: 1, data: initialData }),
}));
