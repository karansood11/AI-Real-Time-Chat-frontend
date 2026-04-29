import { getToken } from "next-auth/jwt";
import { NextResponse } from "next/server";
import { createHmac } from "crypto";

function base64UrlEncode(value) {
  return Buffer.from(value)
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

function signJwt(payload, secret) {
  const header = { alg: "HS256", typ: "JWT" };
  const encodedHeader = base64UrlEncode(JSON.stringify(header));
  const encodedPayload = base64UrlEncode(JSON.stringify(payload));
  const unsignedToken = `${encodedHeader}.${encodedPayload}`;
  const signature = createHmac("sha256", secret)
    .update(unsignedToken)
    .digest("base64");
  const encodedSignature = signature
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
  return `${unsignedToken}.${encodedSignature}`;
}

export async function GET(req) {
  const tokenPayload = await getToken({
    req,
    raw: false,
    secret: process.env.NEXTAUTH_SECRET,
  });
  if (!tokenPayload) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const signedToken = signJwt(tokenPayload, process.env.NEXTAUTH_SECRET);
  return NextResponse.json({ token: signedToken });
}
