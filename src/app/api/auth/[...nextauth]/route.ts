import bcrypt from "bcryptjs";
import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import NextAuth, { type NextAuthOptions, Profile } from "next-auth";

import { dbConnect } from "@/lib/db";
import { UserModel } from "@/models/User";

export const runtime = "nodejs";

export const authOptions: NextAuthOptions = {
  pages: { signIn: "/auth/signin" },
  secret: process.env.NEXTAUTH_SECRET,
  session: { strategy: "jwt" },

  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;
        await dbConnect();
        const email = credentials.email.toLowerCase();
        const user = await UserModel.findOne({ email }).select("+password");
        if (!user || !user.password) return null;

        const ok = await bcrypt.compare(credentials.password, user.password);
        if (!ok) return null;

        return {
          id: String(user._id),
          name: user.displayName ?? `${user.firstName} ${user.lastName}`.trim(),
          email: user.email,
          role: user.role,
        };
      },
    }),
  ],

  callbacks: {
    async signIn({ user, account, profile }) {
      if (account?.provider === "google") {
        await dbConnect();
        const email = user.email?.toLowerCase();
        if (!email) return false;

        const given = (profile as Profile & { given_name?: string })
          ?.given_name;
        const family = (profile as Profile & { family_name?: string })
          ?.family_name;
        const [firstFromName, ...rest] = (user.name ?? "").split(" ");
        const fallbackFirst = firstFromName || "Google";
        const fallbackLast = rest.join(" ") || "User";

        await UserModel.findOneAndUpdate(
          { email },
          {
            $set: { lastLoginAt: new Date(), isEmailVerified: true },
            $setOnInsert: {
              firstName: given ?? fallbackFirst,
              lastName: family ?? fallbackLast,
              email,
              role: email === process.env.ADMIN_EMAIL ? "ADMIN" : "user",
              plan: "free",
              isActive: true,
            },
          },
          {
            upsert: true,
            new: false,
            runValidators: true,
            setDefaultsOnInsert: true,
          }
        );

        const dbUser = await UserModel.findOne({ email })
          .select("_id role")
          .lean();
        if (dbUser) {
          const role: "user" | "ADMIN" =
            dbUser.role === "ADMIN" ? "ADMIN" : "user";
          (user as {
            id?: string;
            role?: "user" | "ADMIN";
          }).id = String(dbUser._id);
          (user as {
            id?: string;
            role?: "user" | "ADMIN";
          }).role = role;
        }
        return true;
      }

      if (user && "email" in user && typeof user.email === "string") {
        try {
          await dbConnect();
          await UserModel.findOneAndUpdate(
            { email: user.email.toLowerCase() },
            { $set: { lastLoginAt: new Date() } },
            { new: false }
          );
        } catch (err) {
          console.error("Failed to update lastLoginAt", err);
        }
      }

      return true;
    },

    async redirect({ url, baseUrl }) {
      if (url.startsWith("/")) return `${baseUrl}${url}`;
      try {
        const u = new URL(url);
        const b = new URL(baseUrl);
        if (u.origin === b.origin) return url;
      } catch {}
      return baseUrl;
    },

    async jwt({ token, user }) {
      if (user) {
        const u = user as {
          id?: string;
          role?: "user" | "ADMIN";
          email?: string | null;
        };
        if (u.id) token.uid = u.id;
        if (u.role) token.role = u.role;
        if (u.email && !token.email) token.email = u.email;
      }

      if (!token.uid && token?.email) {
        await dbConnect();
        const u = await UserModel.findOne({ email: token.email.toLowerCase() })
          .select("_id role")
          .lean();
        if (u) {
          token.uid = String(u._id);
          token.role = (u.role as "user" | "ADMIN") ?? "user";
        }
      }
      if (token?.email && token.email === process.env.ADMIN_EMAIL) {
        token.role = "ADMIN";
      }
      return token;
    },

    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.uid as string | undefined;
        session.user.role = (token.role as "user" | "ADMIN") ?? "user";
      }
      return session;
    },
  },
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };
