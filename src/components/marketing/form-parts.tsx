// Pieces shared by the client enquiry form and the vendor partner form, so the
// two look and behave the same.

export const inputClass =
  "w-full border border-stone bg-white px-4 py-3 text-ink outline-none transition-colors placeholder:text-muted/60 focus:border-accent";

export const labelClass = "type-label mb-2 block text-muted";

export const submitClass =
  "type-label inline-flex items-center justify-center bg-accent px-7 py-3.5 text-paper transition-colors hover:bg-accent-dark disabled:opacity-50";

export function FieldError({ messages }: { messages?: string[] }) {
  if (!messages?.length) return null;
  return <p className="type-small mt-1.5 text-brick">{messages[0]}</p>;
}

// Hidden from people, tempting to bots. Any submission that fills it in is
// silently dropped by the server action. The name must stay "website" to match
// the check in actions.ts (the vendor form's real web address field is
// "website_url" for this reason).
export function Honeypot() {
  return (
    <div aria-hidden className="absolute -left-[9999px]">
      <label>
        Website
        <input name="website" tabIndex={-1} autoComplete="off" />
      </label>
    </div>
  );
}
