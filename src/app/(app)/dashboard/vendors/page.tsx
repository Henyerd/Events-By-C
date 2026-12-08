import { Suspense } from "react";
import Link from "next/link";
import { listVendorInquiries } from "@/lib/vendor-inquiries";
import { VendorInquiryList } from "@/components/dashboard/vendor-inquiry-list";
import { NoAccess } from "@/components/dashboard/no-access";

export const metadata = { title: "Vendor Enquiries" };

async function InquiryList() {
  const result = await listVendorInquiries();
  if (result.access === "denied") return <NoAccess />;
  const { inquiries, tableMissing } = result.data;

  if (tableMissing) {
    return (
      <div className="mt-10 max-w-xl border border-stone bg-white p-8">
        <h2 className="type-h3">One setup step left</h2>
        <p className="type-body mt-3 text-muted">
          The <code className="font-mono text-[0.9em]">vendor_inquiries</code>{" "}
          table doesn&apos;t exist yet. Run{" "}
          <code className="font-mono text-[0.9em]">vendor-inquiries.sql</code> in
          the Supabase SQL Editor, then reload this page.
        </p>
      </div>
    );
  }

  if (inquiries.length === 0) {
    return (
      <p className="type-body mt-10 text-muted">
        No vendor enquiries yet. They appear here when someone fills in the
        vendor form on the{" "}
        <Link href="/contact#vendors" className="underline hover:text-accent">
          contact page
        </Link>
        .
      </p>
    );
  }

  return <VendorInquiryList inquiries={inquiries} />;
}

export default function VendorInquiriesPage() {
  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-14 lg:py-20">
      <p className="type-eyebrow text-accent">Admin</p>
      <h1 className="type-h2 mt-3">Vendor enquiries</h1>
      <p className="type-lead mt-4 max-w-2xl text-muted">
        Venues, caterers and other vendors who want to partner with us, sent
        from the form on the contact page.
      </p>
      <Suspense fallback={<p className="type-body mt-10 text-muted">Loading enquiries...</p>}>
        <InquiryList />
      </Suspense>
    </main>
  );
}
