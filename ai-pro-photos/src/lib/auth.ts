import NextAuth, { NextAuthConfig } from 'next-auth'
import { PrismaAdapter } from '@auth/prisma-adapter'
import Credentials from 'next-auth/providers/credentials'
import { prisma } from './prisma'
import { compare } from 'bcryptjs'
import { z } from 'zod'

export const authOptions: NextAuthConfig = {
  adapter: PrismaAdapter(prisma),
  session: { strategy: 'jwt' },
  providers: [
    Credentials({
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      authorize: async (credentials) => {
        const schema = z.object({ email: z.string().email(), password: z.string().min(6) })
        const parsed = schema.safeParse(credentials)
        if (!parsed.success) return null
        const user = await prisma.user.findUnique({ where: { email: parsed.data.email } })
        if (!user || !user.passwordHash) return null
        const valid = await compare(parsed.data.password, user.passwordHash)
        if (!valid) return null
        return { id: user.id, email: user.email ?? undefined, name: user.name ?? undefined }
      }
    })
  ],
  callbacks: {
    session: async ({ session, token }) => {
      if (token?.sub) {
        session.user = { ...(session.user || {}), id: token.sub } as any
      }
      return session
    }
  }
}

export const { auth, signIn, signOut, handlers: { GET, POST } } = NextAuth(authOptions)