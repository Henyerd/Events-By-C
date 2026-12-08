"use client";

import { useActionState } from "react";
import type { ContactFormState } from "@/types";
import { VENDOR_CATEGORY_LABELS } from "@/lib/vendor-categories";
import {
  FieldError,
  Honeypot,
  inputClass,
  labelClass,
  submitClass,
} from "./form-parts";

type Props = {
  action: (
    prev: ContactFormState,
    formData: FormData,
  ) => Promise<ContactFormState>;
};

export function VendorForm({ action }: Props) {
  const [state, formAction, pending] = useActionState(action, {});
  const v = state.values ?? {};
  const errors = state.fieldErrors ?? {};

  if (state.success) {
    return (
      <div className="border border-stone bg-paper px-8 py-12 text-center">
        <h3 className="type-h3">Thank you.</h3>
        <p className="type-body mt-4 text-muted">
          We&apos;ve received your details. We review every partner enquiry and
          will be in touch if there&apos;s a fit.
        </p>
      </div>
    );
  }

  return (
    <form action={formAction} className="grid gap-6 sm:grid-cols-2">
      <Honeypot />

      <div>
        <label className={labelClass} htmlFor="v_business_name">Business name</label>
        <input id="v_business_name" name="business_name" required autoComplete="organization"
          defaultValue={v.business_name} className={inputClass} />
        <FieldError messages={errors.business_name} />
      </div>

      <div>
        <label className={labelClass} htmlFor="v_contact_name">Contact name</label>
        <input id="v_contact_name" name="contact_name" required autoComplete="name"
          defaultValue={v.contact_name} className={inputClass} />
        <FieldError messages={errors.contact_name} />
      </div>

      <div>
        <label className={labelClass} htmlFor="v_email">Email</label>
        <input id="v_email" name="email" type="email" required autoComplete="email"
          defaultValue={v.email} className={inputClass} />
        <FieldError messages={errors.email} />
      </div>

      <div>
        <label className={labelClass} htmlFor="v_phone">Phone</label>
        <input id="v_phone" name="phone" type="tel" required autoComplete="tel"
          defaultValue={v.phone} className={inputClass} />
        <FieldError messages={errors.phone} />
      </div>

      <div>
        <label className={labelClass} htmlFor="v_category">Vendor category</label>
        <select id="v_category" name="category" required
          defaultValue={v.category || ""} className={inputClass}>
          <option value="" disabled>Select one</option>
          {Object.entries(VENDOR_CATEGORY_LABELS).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
        <FieldError messages={errors.category} />
      </div>

      <div>
        <label className={labelClass} htmlFor="v_service_area">Service area</label>
        <input id="v_service_area" name="service_area" required
          placeholder="e.g. Calgary and surrounding area"
          defaultValue={v.service_area} className={inputClass} />
        <FieldError messages={errors.service_area} />
      </div>

      <div className="sm:col-span-2">
        <label className={labelClass} htmlFor="v_website_url">Website (optional)</label>
        <input id="v_website_url" name="website_url" inputMode="url" autoComplete="url"
          placeholder="yourbusiness.com"
          defaultValue={v.website_url} className={inputClass} />
        <FieldError messages={errors.website_url} />
      </div>

      <div className="sm:col-span-2">
        <label className={labelClass} htmlFor="v_message">What you offer</label>
        <textarea id="v_message" name="message" rows={6} required
          placeholder="Tell us what you offer and your package range, for example capacity, per-guest or package pricing, and what's included."
          defaultValue={v.message} className={inputClass} />
        <FieldError messages={errors.message} />
      </div>

      {state.error && (
        <p className="type-small text-brick sm:col-span-2">{state.error}</p>
      )}

      <div className="sm:col-span-2">
        <button type="submit" disabled={pending} className={submitClass}>
          {pending ? "Sending..." : "Send partner enquiry"}
        </button>
      </div>
    </form>
  );
}
