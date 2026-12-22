import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function GET() {
  const cookieStore =await cookies();

  const accessToken =cookieStore.get("accessToken")?.value;

  if (!accessToken) {
    return NextResponse.json(
      { message:"Please log in to your account." },
      { status: 401 }
    );
  }

  try {
    const res = await fetch(`${process.env.BASE_URL_SERVER}/basket`
      , {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );
    if (res.status===401) {
      return NextResponse.json(
        { message: "Please log in to your account."},
        { status: 401 }
      );
    }

    
    const basket = await res.json();

    // e.g. 404 "Your cart is empty.": pass the error on so the page can redirect
    if (!res.ok) {
      return NextResponse.json(
        { message: basket.message || "Unable to load your cart." },
        { status: res.status }
      );
    }
    
    return NextResponse.json({ basket });

  } catch (error) {
    return NextResponse.json(
      { message: "Connection error." },
      { status: 500 }
    );
  }
}
