"use client";

import { useActionState } from "react";
import type { ContactFormState } from "@/types";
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

export function ContactForm({ action }: Props) {
  const [state, formAction, pending] = useActionState(action, {});
  const v = state.values ?? {};
  const errors = state.fieldErrors ?? {};

  if (state.success) {
    return (
      <div className="border border-stone bg-sand px-8 py-12 text-center">
        <h2 className="type-h3">Thank you.</h2>
        <p className="type-body mt-4 text-muted">
          We&apos;ve received your request and will be in touch within one
          business day to talk through your event.
        </p>
      </div>
    );
  }

  return (
    <form action={formAction} className="grid gap-6 sm:grid-cols-2">
      <Honeypot />

      <div>
        <label className={labelClass} htmlFor="client_name">Your name</label>
        <input id="client_name" name="client_name" required autoComplete="name"
          defaultValue={v.client_name} className={inputClass} />
        <FieldError messages={errors.client_name} />
      </div>

      <div>
        <label className={labelClass} htmlFor="email">Email</label>
        <input id="email" name="email" type="email" required autoComplete="email"
          defaultValue={v.email} className={inputClass} />
        <FieldError messages={errors.email} />
      </div>

      <div>
        <label className={labelClass} htmlFor="phone">Phone (optional)</label>
        <input id="phone" name="phone" type="tel" autoComplete="tel"
          defaultValue={v.phone} className={inputClass} />
        <FieldError messages={errors.phone} />
      </div>

      <div>
        <label className={labelClass} htmlFor="event_type">Type of event</label>
        <select id="event_type" name="event_type" required
          defaultValue={v.event_type || ""} className={inputClass}>
          <option value="" disabled>Select one</option>
          <option value="wedding">Wedding</option>
          <option value="corporate">Corporate event</option>
          <option value="milestone">Milestone celebration</option>
          <option value="other">Something else</option>
        </select>
        <FieldError messages={errors.event_type} />
      </div>

      <div>
        <label className={labelClass} htmlFor="event_date">Event date (optional)</label>
        <input id="event_date" name="event_date" type="date"
          defaultValue={v.event_date} className={inputClass} />
        <FieldError messages={errors.event_date} />
      </div>

      <div>
        <label className={labelClass} htmlFor="guest_count">Number of guests</label>
        <input id="guest_count" name="guest_count" type="number" min={1} step={1} required
          inputMode="numeric" defaultValue={v.guest_count} className={inputClass} />
        <FieldError messages={errors.guest_count} />
      </div>

      <div className="sm:col-span-2">
        <label className={labelClass} htmlFor="budget">Total budget (CAD)</label>
        <input id="budget" name="budget" type="number" min={1} step={100} required
          inputMode="numeric" placeholder="e.g. 40000"
          defaultValue={v.budget} className={inputClass} />
        <FieldError messages={errors.budget} />
      </div>

      <div className="sm:col-span-2">
        <label className="flex items-center gap-3 text-ink">
          <input type="checkbox" name="has_venue" defaultChecked={v.has_venue === "on"}
            className="h-4 w-4 accent-accent" />
          We already have a venue booked
        </label>
      </div>

      <div className="sm:col-span-2">
        <label className={labelClass} htmlFor="venue_name">Venue name (if booked)</label>
        <input id="venue_name" name="venue_name" defaultValue={v.venue_name}
          className={inputClass} />
        <FieldError messages={errors.venue_name} />
      </div>

      <div className="sm:col-span-2">
        <label className={labelClass} htmlFor="notes">Tell us about your vision</label>
        <textarea id="notes" name="notes" rows={5} defaultValue={v.notes}
          placeholder="Style, atmosphere, what matters most to you..."
          className={inputClass} />
        <FieldError messages={errors.notes} />
      </div>

      {state.error && (
        <p className="type-small text-brick sm:col-span-2">{state.error}</p>
      )}

      <div className="sm:col-span-2">
        <button
          type="submit"
          disabled={pending}
          className={submitClass}
        >
          {pending ? "Sending..." : "Request a consultation"}
        </button>
      </div>
    </form>
  );
}
