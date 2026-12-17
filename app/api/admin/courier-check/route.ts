import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { phone } = await req.json();
    if (!phone || typeof phone !== "string") {
      return NextResponse.json({ error: "মোবাইল নম্বর পাওয়া যায়নি।" }, { status: 400 });
    }

    // নম্বর থেকে শুধু সংখ্যা রেখে বাংলাদেশি ১১ ডিজিট ফরম্যাটে নেওয়া
    const cleaned = phone.replace(/\D/g, "");
    const bdPhone = cleaned.startsWith("880")
      ? cleaned.slice(2)
      : cleaned.startsWith("0")
      ? cleaned
      : "0" + cleaned;

    const apiKey = process.env.BDCOURIER_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        {
          error: "API Key সেট করা নেই। Netlify বা .env ফাইলে BDCOURIER_API_KEY যুক্ত করুন।",
        },
        { status: 400 }
      );
    }

    const res = await fetch("https://bdcourier.com/api/courier-check", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ phone: bdPhone }),
    });

    const data = await res.json();

    if (!res.ok) {
      return NextResponse.json(
        { error: data?.message || "কুরিয়ার ডেটা আনতে সমস্যা হয়েছে।" },
        { status: res.status }
      );
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error("Courier check error:", error);
    return NextResponse.json(
      { error: "সার্ভার এরর হয়েছে। পরে আবার চেষ্টা করুন।" },
      { status: 500 }
    );
  }
}
