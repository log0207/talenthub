'use client';

/**
 * @feature core:auth-context
 * @aiNote Provides authentication state using NextAuth.
 */
import { createContext, useContext } from 'react';
import { SessionProvider, useSession, signOut as nextAuthSignOut } from 'next-auth/react';

// Re-export SessionProvider for root layout
export { SessionProvider } from 'next-auth/react';

interface AuthContextValue {
    user: any | null;
    profile: any | null;
    isLoading: boolean;
    signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
    user: null,
    profile: null,
    isLoading: true,
    signOut: async () => { },
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
    return (
        <SessionProvider>
            <AuthContextWrapper>{children}</AuthContextWrapper>
        </SessionProvider>
    );
}

function AuthContextWrapper({ children }: { children: React.ReactNode }) {
    const { data: session, status } = useSession();

    const signOut = async () => {
        await nextAuthSignOut({ callbackUrl: '/auth/login' });
    };

    return (
        <AuthContext.Provider
            value={{
                user: session?.user ?? null,
                profile: session?.user ?? null, // In NextAuth, profile data is often merged into user
                isLoading: status === 'loading',
                signOut,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}
