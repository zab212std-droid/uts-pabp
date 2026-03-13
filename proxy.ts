import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Nama fungsinya WAJIB diganti jadi 'proxy'
export function proxy(req: NextRequest) {
  const token = req.headers.get("authorization")?.split(" ")[1];

  if (!token) {
    return NextResponse.json({ error: "Unauthorized: No token provided" }, { status: 401 });
  }
  
  return NextResponse.next();
}

export const config = {
  matcher: ["/api/books/:path*"],
};