import "server-only";
import { adminClient, type Access } from "@/lib/admin-access";

export type VendorInquiry = {
  id: string;
  created_at: string;
  business_name: string;
  contact_name: string;
  email: string;
  phone: string;
  category: string;
  service_area: string;
  website: string | null;
  message: string;
};

export type VendorInquiryList = {
  inquiries: VendorInquiry[];
  // True when the vendor_inquiries table hasn't been created yet, so the page
  // can say what to do instead of crashing.
  tableMissing: boolean;
};

// Admin-only, newest first. Uses the shared admin gate, and the database's own
// row-level security refuses anyone who isn't an admin even if this were skipped.
export async function listVendorInquiries(): Promise<Access<VendorInquiryList>> {
  const supabase = await adminClient();
  if (!supabase) return { access: "denied" };

  const { data, error } = await supabase
    .from("vendor_inquiries")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(200);

  if (error) {
    // PostgREST reports a missing table as PGRST205 (or Postgres 42P01).
    if (error.code === "PGRST205" || error.code === "42P01") {
      return { access: "granted", data: { inquiries: [], tableMissing: true } };
    }
    throw new Error(`Could not load vendor enquiries: ${error.message}`);
  }
  return {
    access: "granted",
    data: { inquiries: (data ?? []) as VendorInquiry[], tableMissing: false },
  };
}
