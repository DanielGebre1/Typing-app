import jwt from "jsonwebtoken";

const secret = process.env.JWT_SECRET ?? "fallback-secret-change-me";
const expiresIn = process.env.JWT_EXPIRES_IN ?? "7d";

export interface JwtPayload {
  userId: string;
  email: string;
}

export function signToken(payload: JwtPayload): string {
  const options: jwt.SignOptions = { expiresIn: expiresIn as any };
  return jwt.sign(payload, secret, options);
}

export function verifyToken(token: string): JwtPayload {
  const decoded = jwt.verify(token, secret);
  if (
    typeof decoded === "object" &&
    decoded !== null &&
    "userId" in decoded &&
    "email" in decoded
  ) {
    return decoded as JwtPayload;
  }
  throw new Error("Invalid token payload");
}
