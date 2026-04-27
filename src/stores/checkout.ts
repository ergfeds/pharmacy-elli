import { create } from "zustand";
import { persist } from "zustand/middleware";

export type PurchaseType = "one_time" | "subscription";

export type CheckoutMedical = {
  condition?: string;
  conditionDuration?: string;
  usedBefore?: boolean;
  existingConditions?: string[];
  currentMedications?: string;
  allergies?: string;
  pregnancyStatus?: string;
  flagged?: boolean;
};

export type CheckoutState = {
  productId?: string;
  productSlug?: string;
  productName?: string;
  dosageId?: string;
  dosageLabel?: string;
  purchaseType: PurchaseType;
  unitPriceCents?: number;

  fullName: string;
  dob: string;
  phone: string;
  email: string;

  hasPrescription: boolean | null; // null = undecided
  prescriptionUrl?: string;
  prescriptionDoctor?: string;
  prescriptionDate?: string;

  medical: CheckoutMedical;

  confirmedInfoAccurate: boolean;
  confirmedRisks: boolean;
  confirmedCompliance: boolean;

  address: string;
  city: string;
  region: string;
  postalCode: string;
  deliveryInstructions: string;

  currentStep: number; // 1..6
  set: (patch: Partial<CheckoutState>) => void;
  setMedical: (patch: Partial<CheckoutMedical>) => void;
  resetProductBoundFields: () => void;
  resetAll: () => void;
};

const initial: Omit<CheckoutState, "set" | "setMedical" | "resetProductBoundFields" | "resetAll"> = {
  purchaseType: "one_time",
  fullName: "",
  dob: "",
  phone: "",
  email: "",
  hasPrescription: null,
  medical: {},
  confirmedInfoAccurate: false,
  confirmedRisks: false,
  confirmedCompliance: false,
  address: "",
  city: "",
  region: "",
  postalCode: "",
  deliveryInstructions: "",
  currentStep: 1,
};

export const useCheckout = create<CheckoutState>()(
  persist(
    (set) => ({
      ...initial,
      set: (patch) => set(patch),
      setMedical: (patch) => set((s) => ({ medical: { ...s.medical, ...patch } })),
      resetProductBoundFields: () =>
        set({
          hasPrescription: null,
          prescriptionUrl: undefined,
          prescriptionDoctor: undefined,
          prescriptionDate: undefined,
          medical: {},
          confirmedInfoAccurate: false,
          confirmedRisks: false,
          confirmedCompliance: false,
        }),
      resetAll: () => set({ ...initial }),
    }),
    { name: "pel-checkout-v1" },
  ),
);
