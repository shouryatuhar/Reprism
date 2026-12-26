import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

function redirectWithCookies(location: string, response: NextResponse, request: NextRequest) {
  const redirect = NextResponse.redirect(new URL(location, request.url), { status: 307 });
  response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
  return redirect;
}

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const path = request.nextUrl.pathname;
  if (!url || !anon || anon.includes("replace-with")) {
    if (path.startsWith("/app")) return redirectWithCookies("/login", response, request);
    return response;
  }

  const supabase = createServerClient(url, anon, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => {
          response.cookies.set(name, value, options);
        });
      },
    },
  });

  const { data } = await supabase.auth.getUser();
  if (path.startsWith("/app") && !data.user) {
    const query = new URLSearchParams({ next: path + request.nextUrl.search });
    return redirectWithCookies(`/login?${query}`, response, request);
  }
  if ((path === "/login" || path === "/signup") && data.user) {
    return redirectWithCookies("/app", response, request);
  }
  if (path === "/reset") {
    return redirectWithCookies("/forgot-password", response, request);
  }
  return response;
}

export const config = {
  matcher: ["/app/:path*", "/login", "/signup", "/reset"],
};
