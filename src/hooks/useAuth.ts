import { useSession, signIn, signOut } from 'next-auth/react';
// import { UserRole } from '@prisma/client';

export const useAuth = () => {
  const { data: session, status } = useSession();

  return {
    user: session?.user,
    isLoading: status === 'loading',
    isAuthenticated: status === 'authenticated',
    role: session?.user?.role as string | undefined, // Changed to string
    login: signIn,
    logout: signOut,
  };
};
