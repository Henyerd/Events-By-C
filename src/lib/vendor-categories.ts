// Vendor categories on the partner enquiry form. The keys are what is stored in
// the vendor_inquiries.category column (and checked by the database), so changing
// one means changing the check constraint in vendor-inquiries.sql too.
export const VENDOR_CATEGORY_LABELS = {
  venue: "Venue",
  catering: "Catering",
  decor_florals: "Decor and florals",
  photography_video: "Photography and video",
  entertainment_av: "Entertainment and AV",
  other: "Other",
} as const;

export type VendorCategory = keyof typeof VENDOR_CATEGORY_LABELS;

export const VENDOR_CATEGORY_VALUES = Object.keys(
  VENDOR_CATEGORY_LABELS,
) as [VendorCategory, ...VendorCategory[]];

export function vendorCategoryLabel(value: string) {
  return (VENDOR_CATEGORY_LABELS as Record<string, string>)[value] ?? value;
}
