import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { password } = await req.json();
    const adminPassword = process.env.ADMIN_PASSWORD || "admin1234";

    if (password !== adminPassword) {
      return NextResponse.json({ error: "ভুল পাসওয়ার্ড দিয়েছেন!" }, { status: 401 });
    }

    const res = NextResponse.json({ success: true });
    res.cookies.set("admin_token", "authenticated_admin", {
      httpOnly: true,
      path: "/",
      maxAge: 60 * 60 * 24 * 7, // ৭ দিন লগইন থাকবে
    });

    return res;
  } catch {
    return NextResponse.json({ error: "সার্ভার ত্রুটি" }, { status: 500 });
  }
}
