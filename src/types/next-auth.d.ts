import NextAuth from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      name?: string | null;
      email?: string | null;
      image?: string | null;
      role: string; // "admin", "batch_admin", or "student"
      batchId?: string | null; // For batch admins, the batch they manage
    };
    accessToken?: string;
    refreshToken?: string;
  }

  interface User {
    id: string;
    name?: string | null;
    email?: string | null;
    image?: string | null;
    role: string; // "admin", "batch_admin", or "student"
    batchId?: string | null; // For batch admins, the batch they manage
    accessToken?: string;
    refreshToken?: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    role: string;
    batchId?: string | null;
    accessToken?: string;
    refreshToken?: string;
  }
}