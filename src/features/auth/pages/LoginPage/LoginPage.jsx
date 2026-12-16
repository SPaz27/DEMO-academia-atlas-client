// src/features/auth/pages/LoginPage/LoginPage.jsx

import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../../common/hooks/useAuth';
import { ROLE_HOME_PATHS } from '../../../../common/utils/formatters';
import { AlertBanner } from '../../../../common/components/ui/AlertBanner/AlertBanner';
import { Button } from '../../../../common/components/ui/Button/Button';
import styles from './LoginPage.module.css';

const SEED_ACCOUNTS_REFERENCE = [
    { id: 'admin', role: 'Admin', email: 'admin@academiaatlas.com', password: 'AdminAtlas2026!' },
    { id: 'recepcion', role: 'Recepción', email: 'recepcion@academiaatlas.com', password: 'RecepAtlas2026!' },
    { id: 'alumno-activo', role: 'Alumno activo', email: 'alumno1@academiaatlas.com', password: 'AlumnoAtlas2026!' },
    { id: 'alumno-moroso', role: 'Alumno moroso', email: 'alumno2@academiaatlas.com', password: 'AlumnoAtlas2026!' }
];

export function LoginPage() {
    const { user, isAuthenticated, login } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    if (isAuthenticated && user) {
        const destination = location.state?.from || ROLE_HOME_PATHS[user.role] || '/';
        return <Navigate to={destination} replace />;
    }

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError('');

        const trimmedEmail = email.trim();
        if (!trimmedEmail || !password) {
            setError('Ingresa tu correo electrónico y contraseña para continuar.');
            return;
        }

        setIsSubmitting(true);
        try {
            const session = await login({ email: trimmedEmail, password });
            const fallbackPath = ROLE_HOME_PATHS[session.user?.role] || '/';
            const destination = location.state?.from || fallbackPath;
            navigate(destination, { replace: true });
        } catch (err) {
            setError(err.message || 'No fue posible iniciar sesión.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <main className={styles.page}>
            <section className={styles.shell} aria-labelledby="login-heading">
                <div className={styles.card}>
                    <header className={styles.header}>
                        <h1 id="login-heading" className={styles.title}>
                            Iniciar sesión en Academia Atlas
                        </h1>
                        <p className={styles.subtitle}>
                            Accede con tu cuenta de alumno, recepción o administración
                        </p>
                    </header>

                    {error && (
                        <AlertBanner
                            tone="danger"
                            title="Acceso denegado"
                            message={error}
                        />
                    )}

                    <form className={styles.form} onSubmit={handleSubmit} noValidate>
                        <div className={styles.field}>
                            <label htmlFor="login-email" className={styles.label}>
                                Correo electrónico
                            </label>
                            <input
                                id="login-email"
                                name="email"
                                type="email"
                                autoComplete="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="nombre@academiaatlas.com"
                                className={styles.input}
                            />
                        </div>

                        <div className={styles.field}>
                            <label htmlFor="login-password" className={styles.label}>
                                Contraseña
                            </label>
                            <input
                                id="login-password"
                                name="password"
                                type="password"
                                autoComplete="current-password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Ingresa tu contraseña"
                                className={styles.input}
                            />
                        </div>

                        <Button
                            type="submit"
                            size="lg"
                            fullWidth
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? 'Verificando acceso...' : 'Entrar'}
                        </Button>
                    </form>

                    <p className={styles.footerNote}>
                        ¿Aún no tienes plan?{' '}
                        <Link to="/#inscripcion" className={styles.inlineLink}>
                            Inscribirme en un plan
                        </Link>
                    </p>
                </div>

                <aside className={styles.reference} aria-label="Credenciales de prueba del seed">
                    <h2 className={styles.referenceTitle}>Credenciales de prueba</h2>
                    <p className={styles.referenceLead}>
                        Ingresa manualmente cualquiera de las cuentas cargadas por el seed local para probar cada rol.
                    </p>
                    <div className={styles.tableWrap}>
                        <table className={styles.table}>
                            <thead>
                                <tr>
                                    <th>Rol</th>
                                    <th>Correo</th>
                                    <th>Contraseña</th>
                                </tr>
                            </thead>
                            <tbody>
                                {SEED_ACCOUNTS_REFERENCE.map((account) => (
                                    <tr key={account.id}>
                                        <td className={styles.roleCell}>{account.role}</td>
                                        <td className={styles.monoCell}>{account.email}</td>
                                        <td className={styles.monoCell}>{account.password}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </aside>
            </section>
        </main>
    );
}
