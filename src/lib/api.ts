import { NextResponse, type NextRequest } from "next/server";
import { AppError, unauthorized } from "@/utils/errors";
import { getSessionUserId, SESSION_COOKIE } from "./auth";
import { connectDb } from "./mongodb";

type Context<P> = { params: Promise<P> };

/** Rejects cross-site state changes (in addition to the SameSite=Lax cookie). */
function assertSameOrigin(req: NextRequest) {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return;
  const origin = req.headers.get("origin");
  if (!origin) return; // non-browser clients
  const host = (process.env.TRUST_PROXY === "true" && req.headers.get("x-forwarded-host")) || req.headers.get("host");
  if (!URL.canParse(origin) || new URL(origin).host !== host) throw new AppError(403, "Cross-origin request blocked");
}

/** Wraps a route handler with the origin check, DB connection and error formatting. */
export function route<P = Record<string, never>>(
  handler: (req: NextRequest, params: P) => Promise<Response>,
) {
  return async (req: NextRequest, context: Context<P>): Promise<Response> => {
    try {
      assertSameOrigin(req);
      await connectDb();
      return await handler(req, await context.params);
    } catch (error) {
      if (error instanceof AppError) {
        return NextResponse.json(
          { error: error.message, fields: error.fields },
          { status: error.status, headers: error.headers },
        );
      }
      console.error(error);
      return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
    }
  };
}

export const viewerId = (req: NextRequest) => getSessionUserId(req.cookies.get(SESSION_COOKIE)?.value);

export async function requireUserId(req: NextRequest): Promise<string> {
  const id = await viewerId(req);
  if (!id) throw unauthorized();
  return id;
}

export async function readJson(req: NextRequest): Promise<unknown> {
  if (!req.headers.get("content-type")?.includes("application/json")) {
    throw new AppError(415, "Send a JSON body");
  }
  try {
    return await req.json();
  } catch {
    throw new AppError(400, "Invalid JSON");
  }
}
