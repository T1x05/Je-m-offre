import { timingSafeEqual } from "node:crypto";

export function checkAdminPassword(password: string) {
  const expected = process.env.ADMIN_PASSWORD || "admin123";
  const actualBuffer = Buffer.from(password);
  const expectedBuffer = Buffer.from(expected);
  return actualBuffer.length === expectedBuffer.length && timingSafeEqual(actualBuffer, expectedBuffer);
}

export function isAuthorized(request: Request) {
  return checkAdminPassword(request.headers.get("x-admin-password") || "");
}

export function unauthorized() {
  return Response.json({ error: "Mot de passe administrateur incorrect." }, { status: 401 });
}
