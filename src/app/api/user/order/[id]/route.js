import { cookies } from "next/headers";
import { NextResponse } from "next/server";

// Proxy for changing or cancelling one reservation: PUT / DELETE /api/user/order/:id
async function forward(method, req, context) {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("accessToken")?.value;

  if (!accessToken) {
    return NextResponse.json(
      { error: "Please log in to your account." },
      { status: 401 }
    );
  }

  const { id } = await context.params;
  const headers = { Authorization: `Bearer ${accessToken}` };
  let body;

  if (method === "PUT") {
    body = JSON.stringify(await req.json());
    headers["Content-Type"] = "application/json";
  }

  try {
    const res = await fetch(`${process.env.BASE_URL_SERVER}/order/${id}`, {
      method,
      headers,
      body,
    });
    const data = await res.json();
    return NextResponse.json(res.ok ? { data } : data, { status: res.status });
  } catch (error) {
    return NextResponse.json({ message: "Connection error." }, { status: 500 });
  }
}

export const PUT = (req, context) => forward("PUT", req, context);
export const DELETE = (req, context) => forward("DELETE", req, context);
