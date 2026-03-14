import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/utils/supabase/middleware";
import { createServerClient } from "@supabase/ssr";

export async function middleware(request: NextRequest) {
  // 1. Update the session first (handles cookie refreshing)
  let response = await updateSession(request);

  // 2. Create a one-off client to check user status
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          response = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const { data: { user } } = await supabase.auth.getUser();
  const path = request.nextUrl.pathname;

  // Protect all /dashboard, /portal, /audit routes
  const isProtectedRoute = 
    path.startsWith("/dashboard") || 
    path.startsWith("/portal") || 
    path.startsWith("/audit");

  if (isProtectedRoute && !user) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  if (user) {
    // Fetch the role from the public.users table
    const { data: userData } = await supabase
      .from("users")
      .select("role")
      .eq("id", user.id)
      .single();

    const role = userData?.role;

    // RBAC: Redirect based on role if they try to access the wrong section
    if (path.startsWith("/dashboard") && role !== "ORG_ADMIN") {
      return NextResponse.redirect(new URL("/login", request.url));
    }
    if (path.startsWith("/portal") && role !== "CITIZEN") {
      return NextResponse.redirect(new URL("/login", request.url));
    }
    if (path.startsWith("/audit") && role !== "AUDITOR") {
      return NextResponse.redirect(new URL("/login", request.url));
    }

    // If logged in and on /login, redirect to their home
    if (path === "/login") {
      if (role === "ORG_ADMIN") return NextResponse.redirect(new URL("/dashboard", request.url));
      if (role === "CITIZEN") return NextResponse.redirect(new URL("/portal", request.url));
      if (role === "AUDITOR") return NextResponse.redirect(new URL("/audit", request.url));
    }
  }

  return response;
}

export const config = {
  matcher: ["/dashboard/:path*", "/portal/:path*", "/audit/:path*", "/login"],
};
