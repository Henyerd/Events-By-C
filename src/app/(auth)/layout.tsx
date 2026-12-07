import { Logo } from "@/components/marketing/logo";

// Shell for the login and signup pages: same palette as the rest of the site.
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-1 flex-col bg-paper font-sans text-ink">
      <header className="border-b border-stone/60">
        <div className="mx-auto flex h-20 max-w-7xl items-center px-6 lg:px-10">
          <Logo />
        </div>
      </header>
      <div className="flex flex-1 items-center justify-center px-6 py-16">
        {children}
      </div>
    </div>
  );
}
