// src/features/students/pages/StudentPortalPage/StudentPortalPage.jsx

import { useEffect, useState } from 'react';
import {
    PAYMENT_STATUS_META,
    STUDENT_STATUS_META,
    buildWhatsAppReminderUrl,
    formatCurrency,
    formatDate,
    formatDateTime
} from '../../../../common/utils/formatters';
import { AlertBanner } from '../../../../common/components/ui/AlertBanner/AlertBanner';
import { StatusBadge } from '../../../../common/components/ui/StatusBadge/StatusBadge';
import { fetchMyStudentProfile } from '../../services/studentsService';
import styles from './StudentPortalPage.module.css';

export function StudentPortalPage() {
    const [profile, setProfile] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        let isCancelled = false;

        const loadProfile = async () => {
            setIsLoading(true);
            setError('');
            try {
                const data = await fetchMyStudentProfile();
                if (!isCancelled) {
                    setProfile(data);
                }
            } catch (err) {
                if (!isCancelled) {
                    setError(err.message || 'No se pudo cargar tu información de membresía.');
                }
            } finally {
                if (!isCancelled) {
                    setIsLoading(false);
                }
            }
        };

        loadProfile();

        return () => {
            isCancelled = true;
        };
    }, []);

    if (isLoading) {
        return (
            <main className={styles.page} aria-busy="true">
                <div className={styles.loadingCard}>Cargando tu plan y registros...</div>
            </main>
        );
    }

    if (error) {
        return (
            <main className={styles.page}>
                <AlertBanner
                    tone="danger"
                    title="Error al cargar tu cuenta"
                    message={error}
                />
            </main>
        );
    }

    if (!profile) {
        return (
            <main className={styles.page}>
                <AlertBanner
                    tone="neutral"
                    title="Sin perfil de alumno"
                    message="No encontramos una matrícula activa asociada a esta cuenta."
                />
            </main>
        );
    }

    const statusMeta = STUDENT_STATUS_META[profile.status] || {
        label: profile.status,
        tone: 'neutral'
    };
    const delinquency = profile.delinquency || {
        overdue_days: 0,
        grace_days: 5,
        is_delinquent: false
    };
    const payments = profile.payments || [];
    const attendances = profile.attendances || [];
    const plan = profile.plan || {};

    const whatsappUrl = buildWhatsAppReminderUrl({
        studentName: profile.user?.full_name,
        planName: plan.name,
        amount: plan.price,
        dueDate: profile.due_date
    });

    return (
        <main className={styles.page}>
            <header className={styles.header}>
                <div>
                    <h1 className={styles.title}>Mi cuenta</h1>
                    <p className={styles.subtitle}>
                        {profile.user?.full_name} · {profile.user?.email}
                    </p>
                </div>
                <StatusBadge label={statusMeta.label} tone={statusMeta.tone} />
            </header>

            {delinquency.is_delinquent && (
                <AlertBanner
                    tone="danger"
                    title="Ingreso restringido por estado de pago"
                    code={delinquency.overdue_days > 0 ? `${delinquency.overdue_days} días de atraso` : statusMeta.label}
                    message={`Tu membresía supera el margen de tolerancia (${delinquency.grace_days} días) o no se encuentra activa. Regulariza tu pago para habilitar el check-in en recepción.`}
                    action={
                        <a
                            href={whatsappUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={styles.whatsappAction}
                        >
                            Consultar por WhatsApp
                        </a>
                    }
                />
            )}

            <section className={styles.metricsGrid} aria-label="Resumen de membresía">
                <article className={styles.metricCard}>
                    <span className={styles.metricLabel}>Plan asignado</span>
                    <p className={styles.metricValue}>{plan.name || 'Sin plan'}</p>
                    <span className={`${styles.metricMeta} tabular`}>
                        {formatCurrency(plan.price)} · {plan.max_capacity || 0} cupos/turno
                    </span>
                </article>

                <article className={styles.metricCard}>
                    <span className={styles.metricLabel}>Próximo vencimiento</span>
                    <p className={`${styles.metricValue} tabular`}>{formatDate(profile.due_date)}</p>
                    <span className={`${styles.metricMeta} tabular`}>
                        {delinquency.overdue_days > 0
                            ? `${delinquency.overdue_days} días vencido`
                            : 'Al día con la fecha de pago'}
                    </span>
                </article>

                <article className={styles.metricCard}>
                    <span className={styles.metricLabel}>Asistencias registradas</span>
                    <p className={`${styles.metricValue} tabular`}>{attendances.length}</p>
                    <span className={styles.metricMeta}>
                        {attendances[0]
                            ? `Último turno: ${attendances[0].session_slot}`
                            : 'Sin asistencias registradas'}
                    </span>
                </article>
            </section>

            <div className={styles.tablesGrid}>
                <section className={styles.panel} aria-labelledby="payments-history-heading">
                    <div className={styles.panelHeader}>
                        <h2 id="payments-history-heading" className={styles.panelTitle}>
                            Historial de pagos
                        </h2>
                        <span className={`${styles.panelCount} tabular`}>{payments.length}</span>
                    </div>

                    {payments.length === 0 ? (
                        <p className={styles.emptyText}>Aún no tienes pagos registrados.</p>
                    ) : (
                        <div className={styles.tableWrap}>
                            <table className={styles.table}>
                                <thead>
                                    <tr>
                                        <th>Fecha</th>
                                        <th>Monto</th>
                                        <th>Estado</th>
                                        <th>Comprobante</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {payments.map((payment) => {
                                        const payMeta = PAYMENT_STATUS_META[payment.status] || {
                                            label: payment.status,
                                            tone: 'neutral'
                                        };
                                        return (
                                            <tr key={payment.id}>
                                                <td className="tabular">{formatDateTime(payment.paid_at)}</td>
                                                <td className={`${styles.amountCell} tabular`}>
                                                    {formatCurrency(payment.amount)}
                                                </td>
                                                <td>
                                                    <StatusBadge label={payMeta.label} tone={payMeta.tone} />
                                                </td>
                                                <td>
                                                    {payment.receipt_url ? (
                                                        <a
                                                            href={payment.receipt_url}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className={styles.receiptLink}
                                                        >
                                                            Ver archivo
                                                        </a>
                                                    ) : (
                                                        <span className={styles.mutedText}>—</span>
                                                    )}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>

                <section className={styles.panel} aria-labelledby="attendance-history-heading">
                    <div className={styles.panelHeader}>
                        <h2 id="attendance-history-heading" className={styles.panelTitle}>
                            Historial de asistencias
                        </h2>
                        <span className={`${styles.panelCount} tabular`}>{attendances.length}</span>
                    </div>

                    {attendances.length === 0 ? (
                        <p className={styles.emptyText}>Todavía no registras asistencias.</p>
                    ) : (
                        <div className={styles.tableWrap}>
                            <table className={styles.table}>
                                <thead>
                                    <tr>
                                        <th>Fecha y hora</th>
                                        <th>Turno</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {attendances.map((item) => (
                                        <tr key={item.id}>
                                            <td className="tabular">{formatDateTime(item.checked_in_at)}</td>
                                            <td className={`${styles.slotCell} tabular`}>{item.session_slot}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>
            </div>
        </main>
    );
}
