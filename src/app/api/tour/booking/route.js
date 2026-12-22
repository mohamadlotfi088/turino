import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function PUT(req) {
  const cookieStore = await cookies();

  const body = await req.json();

  const accessToken = cookieStore.get("accessToken")?.value;

  if (!accessToken) {
    return NextResponse.json(
      { error: "Please log in to your account." },
      { status: 401 }
    );
  }

  try {
    const res = await fetch(`${process.env.BASE_URL_SERVER}/basket/${body}`, {
      method: "PUT",
      headers: { Authorization: `Bearer ${accessToken}` },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      // Pass the backend's message on (e.g. "This tour is fully booked.")
      const errorData = await res.json().catch(() => ({}));
      return NextResponse.json(
        { message: errorData.message || "Something went wrong." },
        { status: res.status }
      );
    }
    const data = await res.json();

    
    return NextResponse.json({ data });
  } catch (error) {

    
    return NextResponse.json(
      { error: "Connection error." },
      { status: 500 }
    );
  }
}
