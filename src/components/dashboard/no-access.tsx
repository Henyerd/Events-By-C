// Shown to a logged-in user who isn't in the admins table.
export function NoAccess() {
  return (
    <div role="alert" className="mt-10 max-w-xl border border-stone bg-white p-8">
      <h2 className="type-h3">You don&apos;t have access to client reports</h2>
      <p className="type-body mt-3 text-muted">
        Client reports contain private client information, so they are only
        available to administrators. Your account is signed in but isn&apos;t
        set up as an administrator. If you think it should be, ask the account
        owner to grant you access.
      </p>
    </div>
  );
}
