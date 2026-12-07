"use server";

import { cookies } from "next/headers";

export async function removeCookies() {
  cookies().set({
    name: "token",
    value: "",
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

export async function getCookies(name: string) {
  const cookieStore = cookies();
  return cookieStore.get(name);
}

export async function authenticated() {
  const token = await getCookies("token");
  return !!token;
}
