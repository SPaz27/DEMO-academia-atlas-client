// src/features/dashboard/pages/AdminDashboardPage/AdminDashboardPage.jsx

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
    STUDENT_STATUS_META,
    buildWhatsAppReminderUrl,
    formatCurrency,
    formatDate,
    getTodayIsoDate
} from '../../../../common/utils/formatters';
import { AlertBanner } from '../../../../common/components/ui/AlertBanner/AlertBanner';
import { StatusBadge } from '../../../../common/components/ui/StatusBadge/StatusBadge';
import { fetchSummaryReport } from '../../services/reportsService';
import styles from './AdminDashboardPage.module.css';

export function AdminDashboardPage() {
    const [selectedDate, setSelectedDate] = useState(getTodayIsoDate);
    const [report, setReport] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        let isCancelled = false;

        const loadSummary = async () => {
            setIsLoading(true);
            setError('');
            try {
                const data = await fetchSummaryReport({ date: selectedDate });
                if (!isCancelled) {
                    setReport(data);
                }
            } catch (err) {
                if (!isCancelled) {
                    setError(err.message || 'No se pudo cargar el reporte operativo.');
                }
            } finally {
                if (!isCancelled) {
                    setIsLoading(false);
                }
            }
        };

        loadSummary();

        return () => {
            isCancelled = true;
        };
    }, [selectedDate]);

    const students = report?.students || { total: 0, active: 0, delinquent: 0, inactive: 0 };
    const payments = report?.payments || { total_revenue: 0, pending_count: 0 };
    const delinquentList = report?.delinquent_list || [];
    const capacityToday = report?.capacity_today || [];

    return (
        <main className={styles.page}>
            <header className={styles.header}>
                <div>
                    <h1 className={styles.title}>Panel administrativo</h1>
                    <p className={styles.subtitle}>
                        Resumen operativo de alumnos, recaudación, morosidad y aforo por turno
                    </p>
                </div>

                <div className={styles.headerControls}>
                    <label htmlFor="report-date" className={styles.dateLabel}>
                        Fecha de consulta
                    </label>
                    <input
                        id="report-date"
                        type="date"
                        value={selectedDate}
                        onChange={(e) => setSelectedDate(e.target.value)}
                        className={styles.dateInput}
                    />
                </div>
            </header>

            {error && (
                <AlertBanner
                    tone="danger"
                    title="Error al generar el resumen"
                    message={error}
                />
            )}

            <section className={styles.metricsGrid} aria-label="Indicadores principales">
                <article className={styles.metricCard}>
                    <span className={styles.metricLabel}>Alumnos totales</span>
                    <p className={`${styles.metricValue} tabular`}>
                        {isLoading ? '—' : students.total}
                    </p>
                    <span className={`${styles.metricMeta} tabular`}>
                        {isLoading ? 'Cargando...' : `${students.active} activos · ${students.inactive} inactivos`}
                    </span>
                </article>

                <article className={styles.metricCard}>
                    <span className={styles.metricLabel}>Cuentas con morosidad</span>
                    <p className={`${styles.metricValue} ${students.delinquent > 0 ? styles.metricAlert : ''} tabular`}>
                        {isLoading ? '—' : students.delinquent}
                    </p>
                    <span className={styles.metricMeta}>
                        Bloqueadas para check-in hasta regularizar
                    </span>
                </article>

                <article className={styles.metricCard}>
                    <span className={styles.metricLabel}>Ingresos aprobados</span>
                    <p className={`${styles.metricValue} tabular`}>
                        {isLoading ? '—' : formatCurrency(payments.total_revenue)}
                    </p>
                    <span className={`${styles.metricMeta} tabular`}>
                        {isLoading ? 'Cargando...' : `${payments.pending_count} pagos pendientes de revisión`}
                    </span>
                </article>

                <article className={styles.metricCard}>
                    <span className={styles.metricLabel}>Accesos de gestión</span>
                    <div className={styles.quickLinks}>
                        <Link to="/panel/planes" className={styles.quickLink}>Planes</Link>
                        <Link to="/panel/alumnos" className={styles.quickLink}>Alumnos</Link>
                        <Link to="/recepcion/pagos" className={styles.quickLink}>Pagos</Link>
                        <Link to="/recepcion/asistencias" className={styles.quickLink}>Aforo</Link>
                    </div>
                </article>
            </section>

            <div className={styles.contentGrid}>
                <section className={styles.panel} aria-labelledby="delinquency-heading">
                    <div className={styles.panelHeader}>
                        <div>
                            <h2 id="delinquency-heading" className={styles.panelTitle}>
                                Panel de morosidad
                            </h2>
                            <p className={styles.panelSubtitle}>
                                Alumnos con atraso o estado moroso que requieren seguimiento de pago
                            </p>
                        </div>
                        <span className={`${styles.panelCount} tabular`}>
                            {delinquentList.length} {delinquentList.length === 1 ? 'alumno' : 'alumnos'}
                        </span>
                    </div>

                    {isLoading ? (
                        <p className={styles.emptyText}>Consultando cuentas morosas...</p>
                    ) : delinquentList.length === 0 ? (
                        <p className={styles.emptyText}>No hay alumnos morosos registrados en este momento.</p>
                    ) : (
                        <div className={styles.tableWrap}>
                            <table className={styles.table}>
                                <thead>
                                    <tr>
                                        <th>Alumno</th>
                                        <th>Plan</th>
                                        <th>Vencimiento</th>
                                        <th>Atraso</th>
                                        <th>Estado</th>
                                        <th>Recordatorio</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {delinquentList.map((item) => {
                                        const meta = STUDENT_STATUS_META[item.status] || {
                                            label: item.status,
                                            tone: 'danger'
                                        };
                                        const whatsappUrl = buildWhatsAppReminderUrl({
                                            studentName: item.full_name,
                                            planName: item.plan_name,
                                            amount: item.plan_price,
                                            dueDate: item.due_date
                                        });
                                        return (
                                            <tr key={item.id_student}>
                                                <td>
                                                    <div className={styles.studentName}>{item.full_name}</div>
                                                    <div className={styles.studentEmail}>{item.email}</div>
                                                </td>
                                                <td>
                                                    <div>{item.plan_name}</div>
                                                    <div className={`${styles.studentEmail} tabular`}>
                                                        {formatCurrency(item.plan_price)}
                                                    </div>
                                                </td>
                                                <td className="tabular">{formatDate(item.due_date)}</td>
                                                <td className={`${styles.overdueCell} tabular`}>
                                                    {item.overdue_days} días
                                                </td>
                                                <td>
                                                    <StatusBadge label={meta.label} tone={meta.tone} />
                                                </td>
                                                <td>
                                                    <a
                                                        href={whatsappUrl}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className={styles.whatsappLink}
                                                    >
                                                        Enviar WhatsApp
                                                    </a>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>

                <section className={styles.panel} aria-labelledby="capacity-today-heading">
                    <div className={styles.panelHeader}>
                        <div>
                            <h2 id="capacity-today-heading" className={styles.panelTitle}>
                                Aforo registrado ({selectedDate})
                            </h2>
                            <p className={styles.panelSubtitle}>
                                Turnos con asistencias en la fecha seleccionada
                            </p>
                        </div>
                        <Link to="/recepcion/asistencias" className={styles.panelAction}>
                            Ir a check-in
                        </Link>
                    </div>

                    {isLoading ? (
                        <p className={styles.emptyText}>Cargando ocupación...</p>
                    ) : capacityToday.length === 0 ? (
                        <p className={styles.emptyText}>
                            Sin registros de asistencia para {selectedDate}.
                        </p>
                    ) : (
                        <ul className={styles.capacityList}>
                            {capacityToday.map((entry) => {
                                const percent = entry.max_capacity > 0
                                    ? Math.min(100, Math.round((entry.current_count / entry.max_capacity) * 100))
                                    : 0;
                                return (
                                    <li
                                        key={`${entry.session_slot}-${entry.id_plan}`}
                                        className={styles.capacityItem}
                                    >
                                        <div className={styles.capacityTop}>
                                            <div>
                                                <span className={styles.capacityPlan}>{entry.plan_name}</span>
                                                <span className={`${styles.capacitySlot} tabular`}>
                                                    {entry.session_slot}
                                                </span>
                                            </div>
                                            <StatusBadge
                                                label={entry.is_full ? 'Lleno' : `${entry.available_spots} libres`}
                                                tone={entry.is_full ? 'danger' : 'success'}
                                            />
                                        </div>
                                        <div className={styles.barTrack} aria-hidden="true">
                                            <div
                                                className={`${styles.barFill} ${entry.is_full ? styles.barFull : ''}`}
                                                style={{ '--bar-width': `${percent}%` }}
                                            />
                                        </div>
                                        <div className={styles.capacityFoot}>
                                            <span className="tabular">
                                                {entry.current_count}/{entry.max_capacity} asistentes
                                            </span>
                                            <span className="tabular">{percent}%</span>
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                </section>
            </div>
        </main>
    );
}
