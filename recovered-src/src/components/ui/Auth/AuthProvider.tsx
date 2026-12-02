import React, { createContext, useContext } from 'react';

type AuthContextValue = {
    user: null;
    loading: false;
    authenticated: false;
    guestMode: true;
    showAuthPrompt: false;
    showLoginModal: () => void;
    hideLoginModal: () => void;
    showSignUpModal: () => void;
    handleSignOut: () => Promise<void>;
    continueAsGuest: () => Promise<void>;
};

const guestAuthContext: AuthContextValue = {
    user: null,
    loading: false,
    authenticated: false,
    guestMode: true,
    showAuthPrompt: false,
    showLoginModal: () => undefined,
    hideLoginModal: () => undefined,
    showSignUpModal: () => undefined,
    handleSignOut: async () => undefined,
    continueAsGuest: async () => undefined,
};

const AuthContext = createContext<AuthContextValue>(guestAuthContext);

export function useAuth() {
    return useContext(AuthContext);
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
    return <AuthContext.Provider value={guestAuthContext}>{children}</AuthContext.Provider>;
}
