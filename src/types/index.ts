// Shared TypeScript types live here.

// Result returned by the login/signup Server Actions to the form.
export type AuthFormState = {
  error?: string;
  message?: string;
};

// Result returned by the contact form's Server Action to the form.
export type ContactFormState = {
  success?: boolean;
  error?: string; // a problem that isn't tied to one field
  fieldErrors?: Record<string, string[] | undefined>;
  values?: Record<string, string>; // echoed back so the form keeps what was typed
};
