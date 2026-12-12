import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { verifyAccessToken } from "@/src/lib/auth/jwt";

export const runtime = "nodejs";

export const config = {
  matcher: ["/cms/:path*"],
};

export default async function middleware(req: NextRequest) {
  const url = req.nextUrl;
  const pathname = url.pathname;

  const redirectToLogin = () => {
    const loginUrl = url.clone();
    loginUrl.pathname = "/cms/login";
    return NextResponse.redirect(loginUrl);
  };

  const isLoginPage = pathname === "/cms/login";

  const sessionJwt = req.cookies.get("session")?.value;

  let sessionValid = false;
  if (sessionJwt) {
    try {
      verifyAccessToken(sessionJwt);
      sessionValid = true;
    } catch {
      sessionValid = false;
    }
  }

  if (!sessionValid && !isLoginPage) {
    try {
      const refreshRes = await fetch(new URL("/api/auth/refresh", url).toString(), {
        method: "POST",
        headers: {
          cookie: req.headers.get("cookie") ?? "",
        },
        cache: "no-store",
      });

      if (refreshRes.ok) {
        const res = NextResponse.next();
        const setCookie = refreshRes.headers.get("set-cookie");
        if (setCookie) {
          res.headers.set("set-cookie", setCookie);
        }
        return res;
      }
    } catch {
      return redirectToLogin();
    }
    return redirectToLogin();
  }

  if (!sessionJwt && isLoginPage) return NextResponse.next();

  if (!sessionValid && isLoginPage) return NextResponse.next();

  if (isLoginPage) {
    const dashboardUrl = url.clone();
    dashboardUrl.pathname = "/cms/dashboard";
    return NextResponse.redirect(dashboardUrl);
  }

  return NextResponse.next();
}
