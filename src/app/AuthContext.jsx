// src/app/AuthContext.jsx

import { useCallback, useEffect, useMemo, useState } from 'react';
import { getStoredToken, setStoredToken } from '../common/services/apiClient';
import { fetchCurrentSession, loginUser } from '../features/auth/services/authService';
import { AuthContext } from './authContextValue';

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [student, setStudent] = useState(null);
    const [isLoadingSession, setIsLoadingSession] = useState(() => Boolean(getStoredToken()));

    useEffect(() => {
        const token = getStoredToken();
        if (!token) {
            return undefined;
        }

        let isCancelled = false;

        const hydrateSession = async () => {
            try {
                const session = await fetchCurrentSession();
                if (!isCancelled) {
                    setUser(session.user || null);
                    setStudent(session.student || null);
                }
            } catch {
                if (!isCancelled) {
                    setStoredToken(null);
                    setUser(null);
                    setStudent(null);
                }
            } finally {
                if (!isCancelled) {
                    setIsLoadingSession(false);
                }
            }
        };

        hydrateSession();

        return () => {
            isCancelled = true;
        };
    }, []);

    const applySession = useCallback(({ token, user: nextUser, student: nextStudent = null }) => {
        setStoredToken(token);
        setUser(nextUser || null);
        setStudent(nextStudent || null);
    }, []);

    const login = useCallback(async ({ email, password }) => {
        const session = await loginUser({ email, password });
        applySession(session);
        return session;
    }, [applySession]);

    const logout = useCallback(() => {
        setStoredToken(null);
        setUser(null);
        setStudent(null);
    }, []);

    const value = useMemo(
        () => ({
            user,
            student,
            isAuthenticated: Boolean(user),
            isLoadingSession,
            login,
            logout,
            applySession
        }),
        [user, student, isLoadingSession, login, logout, applySession]
    );

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}
