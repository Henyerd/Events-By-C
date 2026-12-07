// Shown to a logged-in user who isn't in the admins table.
export function NoAccess() {
  return (
    <div
      role="alert"
      className="mt-8 rounded-lg border border-foreground/20 p-6"
    >
      <h2 className="text-lg font-semibold">
        You don&apos;t have access to client reports
      </h2>
      <p className="mt-2 opacity-80">
        Client reports contain private client information, so they are only
        available to administrators. Your account is signed in but isn&apos;t
        set up as an administrator. If you think it should be, ask the account
        owner to grant you access.
      </p>
    </div>
  );
}
