import { DefaultSession, DefaultUser } from 'next-auth';

declare module 'next-auth' {
  interface Session extends DefaultSession {
    user: {
      id: string;
      role: string;
      therapistProfileId?: string; // Add therapistProfileId to session
    } & DefaultSession['user'];
  }

  interface User extends DefaultUser {
    id: string;
    role: string;
    therapistProfileId?: string; // Add therapistProfileId to user
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id: string;
    role: string;
    therapistProfileId?: string; // Add therapistProfileId to JWT
  }
}
