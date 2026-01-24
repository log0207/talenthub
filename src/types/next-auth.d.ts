import NextAuth from "next-auth"
import { JWT } from "next-auth/jwt"

declare module "next-auth" {
    interface User {
        role: string
        tenant_id: string
        tenant_slug: string
    }

    interface Session {
        user: {
            id: string
            role: string
            tenant_id: string
            tenant_slug: string
        } & DefaultSession["user"]
    }
}

declare module "next-auth/jwt" {
    interface JWT {
        role: string
        tenant_id: string
        tenant_slug: string
    }
}
