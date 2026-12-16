// src/features/dashboard/pages/AdminDashboardPlaceholderPage/AdminDashboardPlaceholderPage.jsx

import { Link } from 'react-router-dom';
import { useAuth } from '../../../../common/hooks/useAuth';
import styles from './AdminDashboardPlaceholderPage.module.css';

export function AdminDashboardPlaceholderPage() {
    const { user } = useAuth();

    return (
        <main className={styles.page}>
            <header className={styles.header}>
                <h1 className={styles.title}>Panel de administración</h1>
                <p className={styles.subtitle}>
                    Sesión activa: {user?.full_name} ({user?.email})
                </p>
            </header>

            <section className={styles.grid} aria-label="Accesos operativos disponibles">
                <article className={styles.card}>
                    <h2 className={styles.cardTitle}>Control de asistencias y aforo</h2>
                    <p className={styles.cardText}>
                        Registra ingresos de alumnos y supervisa la ocupación por turno en tiempo real.
                    </p>
                    <Link to="/recepcion/asistencias" className={styles.cardLink}>
                        Ir a asistencias
                    </Link>
                </article>

                <article className={styles.card}>
                    <h2 className={styles.cardTitle}>Pagos y comprobantes</h2>
                    <p className={styles.cardText}>
                        Consulta pagos registrados, adjunta comprobantes y envía recordatorios por WhatsApp.
                    </p>
                    <Link to="/recepcion/pagos" className={styles.cardLink}>
                        Ir a pagos
                    </Link>
                </article>

                <article className={styles.cardMuted}>
                    <h2 className={styles.cardTitle}>Gestión administrativa (Fase 4)</h2>
                    <p className={styles.cardText}>
                        El CRUD completo de planes, gestión de alumnos, aprobación de pagos y reportes de morosidad se integrarán en la siguiente fase sobre esta misma ruta.
                    </p>
                </article>
            </section>
        </main>
    );
}
