import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET || "ADD890179XX");

async function verifyToken(token: string): Promise<boolean> {
  try {
    await jwtVerify(token, JWT_SECRET);
    return true;
  } catch {
    return false;
  }
}

async function tryRefresh(refreshToken: string, redirectUrl: URL | null) {
  try {
    const serviceUrl = process.env.USER_SERVICE_URL!;

    const refreshRes = await fetch(
      `${serviceUrl}/refresh`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `refresh_token=${refreshToken}`,
        },
      }
    );

    if (!refreshRes.ok) return null;

    const data = await refreshRes.json();

    if (!data.token || !data.refresh_token) return null;

    const response = redirectUrl
      ? NextResponse.redirect(redirectUrl)
      : NextResponse.next();

    response.cookies.set("token", data.token, {
      httpOnly: true,
      sameSite: "none",
      secure: true,
      path: "/",
      maxAge: 10 * 60,
    });

    response.cookies.set("refresh_token", data.refresh_token, {
      httpOnly: true,
      sameSite: "none",
      secure: true,
      path: "/",
      maxAge: 7 * 24 * 60 * 60,
    });

    return response;
  } catch (error) {
    console.error("[Middleware] Refresh failed:", error);
    return null;
  }
}

export async function middleware(req: NextRequest) {
  const token = req.cookies.get("token")?.value;
  const refreshToken = req.cookies.get("refresh_token")?.value;
  const { pathname } = req.nextUrl;

  if (pathname === "/user-m") {
    if (token && (await verifyToken(token))) {
      return NextResponse.redirect(new URL("/home", req.url));
    }
    if (refreshToken) {
      const refreshed = await tryRefresh(refreshToken, new URL("/home", req.url));
      if (refreshed) return refreshed;
    }
    return NextResponse.next();
  }

  if (token && (await verifyToken(token))) {
    return NextResponse.next();
  }

  if (refreshToken) {
    const refreshed = await tryRefresh(refreshToken, null);
    if (refreshed) return refreshed;
  }

  return NextResponse.redirect(new URL("/user-m", req.url));
}

export const config = {
  matcher: [
    "/user-m",
    "/home/:path*",
    "/chat/:path*",
    "/play/:path*",
    "/game/:path*",
    "/dashboard/:path*",
    "/uno/:path*",
    "/settings/:path*",
    "/leaderboard/:path*",
    "/profile/:path*",
    "/tic-tac-toe/:path*",
  ],
};
