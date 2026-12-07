"use client";

import { useActionState } from "react";
import type { ContactFormState } from "@/types";

type Props = {
  action: (
    prev: ContactFormState,
    formData: FormData,
  ) => Promise<ContactFormState>;
};

const inputClass =
  "w-full border border-stone bg-white px-4 py-3 text-ink outline-none transition-colors placeholder:text-muted/60 focus:border-accent";
const labelClass =
  "mb-2 block text-xs font-medium uppercase tracking-[0.18em] text-muted";

function FieldError({ messages }: { messages?: string[] }) {
  if (!messages?.length) return null;
  return <p className="mt-1.5 text-sm text-red-700">{messages[0]}</p>;
}

export function ContactForm({ action }: Props) {
  const [state, formAction, pending] = useActionState(action, {});
  const v = state.values ?? {};
  const errors = state.fieldErrors ?? {};

  if (state.success) {
    return (
      <div className="border border-stone bg-sand px-8 py-12 text-center">
        <h2 className="font-serif text-3xl">Thank you.</h2>
        <p className="mt-4 text-muted">
          We&apos;ve received your request and will be in touch within one
          business day to talk through your event.
        </p>
      </div>
    );
  }

  return (
    <form action={formAction} className="grid gap-6 sm:grid-cols-2">
      {/* Honeypot: hidden from people, tempting to bots. */}
      <div aria-hidden className="absolute -left-[9999px]">
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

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
        <p className="text-sm text-red-700 sm:col-span-2">{state.error}</p>
      )}

      <div className="sm:col-span-2">
        <button
          type="submit"
          disabled={pending}
          className="inline-flex items-center justify-center bg-accent px-7 py-3.5 text-xs font-medium uppercase tracking-[0.18em] text-paper transition-colors hover:bg-accent-dark disabled:opacity-50"
        >
          {pending ? "Sending..." : "Request a consultation"}
        </button>
      </div>
    </form>
  );
}
