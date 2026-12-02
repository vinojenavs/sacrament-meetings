import type { NextAuthConfig } from "next-auth";

const protectedPatterns = [
  /^\/dashboard(\/.*)?$/,
  /^\/meetings\/new(\/.*)?$/,
  /^\/meetings\/[^/]+\/edit(\/.*)?$/,
];

function isProtectedRoute(pathname: string): boolean {
  return protectedPatterns.some((pattern) => pattern.test(pathname));
}

export const authConfig = {
  secret: process.env.AUTH_SECRET ?? process.env.BETTER_AUTH_SECRET,
  pages: {
    signIn: "/login",
  },
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;

      if (isProtectedRoute(nextUrl.pathname)) {
        return isLoggedIn;
      }

      if (isLoggedIn && nextUrl.pathname === "/login") {
        return Response.redirect(new URL("/dashboard", nextUrl));
      }

      return true;
    },
  },
  providers: [],
} satisfies NextAuthConfig;