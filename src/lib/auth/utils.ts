import { NextRequest } from "next/server";
import { jwtVerify, SignJWT } from "jose";

// Resolve the secret at runtime so Docker's build stage does not
// require production secrets. Fail closed if it is missing.
const getJwtSecret = (): Uint8Array => {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("JWT_SECRET is not configured");
  }

  return new TextEncoder().encode(secret);
};

export interface JWTPayload {
  userId: string;
  role: string;
  [key: string]: string;
}

export const generateToken = async (
  payload: JWTPayload
): Promise<string> => {
  try {
    return await new SignJWT(payload)
      .setProtectedHeader({ alg: "HS256" })
      .setExpirationTime("30d")
      .sign(getJwtSecret());
  } catch (error) {
    console.error("Error generating authentication token.");
    throw error;
  }
};

export const verifyToken = async (
  token: string
): Promise<JWTPayload | null> => {
  if (!token || token === "undefined" || token === "[object Object]") {
    return null;
  }

  try {
    const { payload } = await jwtVerify(token, getJwtSecret());

    if (
      typeof payload.userId !== "string" ||
      typeof payload.role !== "string"
    ) {
      return null;
    }

    return {
      userId: payload.userId,
      role: payload.role,
    };
  } catch {
    return null;
  }
};

export const getTokenFromRequest = (
  request: NextRequest
): string | null => {
  const authHeader = request.headers.get("authorization");

  if (authHeader?.startsWith("Bearer ")) {
    const token = authHeader.substring(7);

    if (token && token !== "undefined" && token !== "[object Object]") {
      return token;
    }
  }

  const cookieToken = request.cookies.get("token")?.value;

  if (
    cookieToken &&
    cookieToken !== "undefined" &&
    cookieToken !== "[object Object]"
  ) {
    return cookieToken;
  }

  return null;
};

export const isAuthenticated = async (request: NextRequest) => {
  const token = getTokenFromRequest(request);

  if (!token) {
    return null;
  }

  return await verifyToken(token);
};

export const requireAuth = async (request: NextRequest) => {
  const auth = await isAuthenticated(request);

  if (!auth) {
    throw new Error("Authentication required");
  }

  return auth;
};

export const requireRole = async (
  request: NextRequest,
  roles: string[]
) => {
  const auth = await requireAuth(request);

  if (!roles.includes(auth.role)) {
    throw new Error("Insufficient permissions");
  }

  return auth;
};
