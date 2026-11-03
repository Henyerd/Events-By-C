import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

const AUTH_PAGES = ["/login", "/signup"];

function redirectTo(request: NextRequest, pathname: string, from: NextResponse) {
  const url = request.nextUrl.clone();
  url.pathname = pathname;
  url.search = "";
  const response = NextResponse.redirect(url);
  // Keep any refreshed auth cookies on the redirect response too.
  from.cookies.getAll().forEach((c) => response.cookies.set(c));
  return response;
}

export async function proxy(request: NextRequest) {
  const { supabaseResponse, user } = await updateSession(request);
  const { pathname } = request.nextUrl;

  // Logged-out visitors can't see the dashboard.
  if (!user && pathname.startsWith("/dashboard")) {
    return redirectTo(request, "/login", supabaseResponse);
  }

  // Logged-in users don't need the login/signup pages.
  if (user && AUTH_PAGES.includes(pathname)) {
    return redirectTo(request, "/dashboard", supabaseResponse);
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    // Run on all paths except static files and images.
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
