import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function PUT(req) {
  const accessToken = (await cookies()).get("accessToken")?.value;
  if (!accessToken) {
    return NextResponse.json(
      { message: "Please log in to your account." },
      { status: 401 }
    );
  }

  try {
    const body = await req.json();
    const response = await fetch(`${process.env.BASE_URL_SERVER}/user/passengers`, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });
    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch {
    return NextResponse.json(
      { message: "Connection error while saving passengers." },
      { status: 500 }
    );
  }
}
