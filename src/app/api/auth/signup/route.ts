import { NextResponse } from "next/server";
import { z } from "zod";
import { dbConnect } from "@/lib/db";
import { UserModel, type PublicUser } from "@/models/User";

export const runtime = "nodejs";

const SignupSchema = z.object({
  firstName: z.string().min(2).max(50),
  lastName: z.string().min(2).max(50),
  email: z.email().transform((v) => v.trim().toLowerCase()),
  password: z.string().min(8).max(128),
  businessName: z.string().max(100).optional(),
});

function isMongoDuplicateKeyError(err: unknown): err is { code: 11000 } {
  return (
    typeof err === "object" &&
    err !== null &&
    "code" in err &&
    (err as { code?: unknown }).code === 11000
  );
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = SignupSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { message: "Invalid input", issues: parsed.error.issues },
        { status: 400 }
      );
    }

    const { firstName, lastName, email, password, businessName } = parsed.data;

    await dbConnect();

    const exists = await UserModel.findOne({ email }).lean();
    if (exists) {
      return NextResponse.json(
        { message: "Email already in use" },
        { status: 409 }
      );
    }

    const userDoc = await UserModel.create({
      firstName,
      lastName,
      email,
      password,
      role: email === process.env.ADMIN_EMAIL ? "ADMIN" : "user",
      plan: "free",
      businessName: businessName || undefined,
      isEmailVerified: false,
      isActive: true,
    });

    const payload: PublicUser = userDoc.toPublicJSON();

    return NextResponse.json(
      { message: "User created", user: payload } as const,
      { status: 201 }
    );
  } catch (err) {
    if (isMongoDuplicateKeyError(err)) {
      return NextResponse.json(
        { message: "Email already in use" },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
}
