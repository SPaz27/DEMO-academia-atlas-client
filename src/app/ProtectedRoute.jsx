// src/app/ProtectedRoute.jsx

import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../common/hooks/useAuth';
import { ROLE_HOME_PATHS } from '../common/utils/formatters';
import styles from './ProtectedRoute.module.css';

export function ProtectedRoute({ allowedRoles = [], children }) {
    const { user, isAuthenticated, isLoadingSession } = useAuth();
    const location = useLocation();

    if (isLoadingSession) {
        return (
            <main aria-busy="true">
                <div className={styles.loadingContainer}>
                    Verificando sesión
                </div>
            </main>
        );
    }

    if (!isAuthenticated) {
        return (
            <Navigate
                to="/iniciar-sesion"
                replace
                state={{ from: location.pathname }}
            />
        );
    }

    if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
        const fallbackPath = ROLE_HOME_PATHS[user.role] || '/';
        return <Navigate to={fallbackPath} replace />;
    }

    return children;
}
