// src/features/payments/pages/ReceptionPaymentsPage/ReceptionPaymentsPage.jsx

import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../../../../common/hooks/useAuth';
import {
    PAYMENT_STATUS_META,
    buildWhatsAppReminderUrl,
    formatCurrency,
    formatDateTime
} from '../../../../common/utils/formatters';
import { AlertBanner } from '../../../../common/components/ui/AlertBanner/AlertBanner';
import { Button } from '../../../../common/components/ui/Button/Button';
import { StatusBadge } from '../../../../common/components/ui/StatusBadge/StatusBadge';
import { fetchStudents } from '../../../students/services/studentsService';
import {
    ALLOWED_RECEIPT_MIME_TYPES,
    MAX_RECEIPT_SIZE_BYTES,
    createPayment,
    fetchPayments,
    updatePaymentStatus
} from '../../services/paymentsService';
import styles from './ReceptionPaymentsPage.module.css';

export function ReceptionPaymentsPage() {
    const { user } = useAuth();
    const isAdmin = user?.role === 'admin';

    const [students, setStudents] = useState([]);
    const [payments, setPayments] = useState([]);
    const [statusFilter, setStatusFilter] = useState('');
    const [studentFilter, setStudentFilter] = useState('');

    const [formStudentId, setFormStudentId] = useState('');
    const [formAmount, setFormAmount] = useState('');
    const [formStatus, setFormStatus] = useState('pending');
    const [receiptFile, setReceiptFile] = useState(null);
    const [fileInputKey, setFileInputKey] = useState(0);

    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [updatingPaymentId, setUpdatingPaymentId] = useState(null);
    const [loadError, setLoadError] = useState('');
    const [feedback, setFeedback] = useState(null);

    const loadPayments = useCallback(async (filters) => {
        const data = await fetchPayments(filters);
        setPayments(data);
    }, []);

    useEffect(() => {
        let isCancelled = false;

        const init = async () => {
            setIsLoading(true);
            setLoadError('');
            try {
                const [studentsData, paymentsData] = await Promise.all([
                    fetchStudents(),
                    fetchPayments()
                ]);
                if (!isCancelled) {
                    setStudents(studentsData);
                    setPayments(paymentsData);
                    if (studentsData.length > 0) {
                        setFormStudentId(String(studentsData[0].id));
                        setFormAmount(String(studentsData[0].plan?.price || ''));
                    }
                }
            } catch (err) {
                if (!isCancelled) {
                    setLoadError(err.message || 'No se pudieron cargar los pagos.');
                }
            } finally {
                if (!isCancelled) {
                    setIsLoading(false);
                }
            }
        };

        init();

        return () => {
            isCancelled = true;
        };
    }, []);

    const handleFilterChange = async ({ nextStatus = statusFilter, nextStudent = studentFilter }) => {
        setStatusFilter(nextStatus);
        setStudentFilter(nextStudent);
        setLoadError('');
        try {
            await loadPayments({ status: nextStatus, id_student: nextStudent });
        } catch (err) {
            setLoadError(err.message || 'No se pudo filtrar el historial de pagos.');
        }
    };

    const handleFormStudentChange = (nextId) => {
        setFormStudentId(nextId);
        const found = students.find((item) => String(item.id) === nextId);
        if (found?.plan?.price) {
            setFormAmount(String(found.plan.price));
        }
    };

    const handleFileChange = (event) => {
        const file = event.target.files?.[0] || null;
        if (!file) {
            setReceiptFile(null);
            return;
        }
        if (!ALLOWED_RECEIPT_MIME_TYPES.includes(file.type)) {
            setFeedback({
                tone: 'danger',
                title: 'Archivo no admitido',
                message: 'Solo se permiten comprobantes en formato JPG, PNG, WEBP o PDF.'
            });
            setReceiptFile(null);
            setFileInputKey((prev) => prev + 1);
            return;
        }
        if (file.size > MAX_RECEIPT_SIZE_BYTES) {
            setFeedback({
                tone: 'danger',
                title: 'Archivo demasiado grande',
                message: 'El comprobante no debe superar los 5 MB.'
            });
            setReceiptFile(null);
            setFileInputKey((prev) => prev + 1);
            return;
        }
        setFeedback(null);
        setReceiptFile(file);
    };

    const handleCreatePayment = async (event) => {
        event.preventDefault();
        setFeedback(null);

        const parsedAmount = Number(formAmount);
        if (!formStudentId || !Number.isFinite(parsedAmount) || parsedAmount <= 0) {
            setFeedback({
                tone: 'warning',
                title: 'Datos incompletos',
                message: 'Selecciona un alumno e ingresa un monto mayor a cero.'
            });
            return;
        }

        setIsSubmitting(true);
        try {
            await createPayment({
                id_student: Number(formStudentId),
                amount: parsedAmount,
                status: formStatus,
                receiptFile
            });
            setReceiptFile(null);
            setFileInputKey((prev) => prev + 1);
            setFeedback({
                tone: 'success',
                title: 'Pago registrado',
                message: 'El registro de pago se guardó correctamente.'
            });
            await loadPayments({ status: statusFilter, id_student: studentFilter });
        } catch (err) {
            setFeedback({
                tone: 'danger',
                title: 'No se pudo registrar el pago',
                message: err.message || 'Ocurrió un error al enviar el pago.'
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleReviewStatus = async (paymentId, nextStatus) => {
        setFeedback(null);
        setUpdatingPaymentId(paymentId);
        try {
            await updatePaymentStatus(paymentId, nextStatus);
            setFeedback({
                tone: 'success',
                title: nextStatus === 'paid' ? 'Pago aprobado' : 'Pago actualizado',
                message:
                    nextStatus === 'paid'
                        ? 'El pago fue marcado como pagado y la vigencia del alumno se actualizó automáticamente.'
                        : 'El estado del comprobante fue actualizado.'
            });
            await loadPayments({ status: statusFilter, id_student: studentFilter });
        } catch (err) {
            setFeedback({
                tone: 'danger',
                title: 'No se pudo actualizar el pago',
                message: err.message || 'Ocurrió un error al cambiar el estado del pago.'
            });
        } finally {
            setUpdatingPaymentId(null);
        }
    };

    return (
        <main className={styles.page}>
            <header className={styles.header}>
                <div>
                    <h1 className={styles.title}>Consulta y registro de pagos</h1>
                    <p className={styles.subtitle}>
                        Verifica el estado de pagos de los alumnos, adjunta comprobantes y envía recordatorios por WhatsApp
                    </p>
                </div>
            </header>

            {loadError && (
                <AlertBanner
                    tone="danger"
                    title="Error al consultar pagos"
                    message={loadError}
                />
            )}

            <section className={styles.panel} aria-labelledby="register-payment-heading">
                <h2 id="register-payment-heading" className={styles.panelTitle}>
                    Registrar pago con comprobante opcional
                </h2>

                {feedback && (
                    <AlertBanner
                        tone={feedback.tone}
                        title={feedback.title}
                        message={feedback.message}
                    />
                )}

                <form className={styles.formGrid} onSubmit={handleCreatePayment} noValidate>
                    <div className={styles.field}>
                        <label htmlFor="pay-student" className={styles.label}>
                            Alumno
                        </label>
                        <select
                            id="pay-student"
                            value={formStudentId}
                            onChange={(e) => handleFormStudentChange(e.target.value)}
                            className={styles.select}
                            disabled={isLoading || students.length === 0}
                        >
                            {students.map((student) => (
                                <option key={student.id} value={String(student.id)}>
                                    {student.user?.full_name} — {student.plan?.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className={styles.field}>
                        <label htmlFor="pay-amount" className={styles.label}>
                            Monto (S/)
                        </label>
                        <input
                            id="pay-amount"
                            type="number"
                            step="0.01"
                            min="1"
                            value={formAmount}
                            onChange={(e) => setFormAmount(e.target.value)}
                            placeholder="120.00"
                            className={styles.input}
                        />
                    </div>

                    <div className={styles.field}>
                        <label htmlFor="pay-status" className={styles.label}>
                            Estado inicial
                        </label>
                        <select
                            id="pay-status"
                            value={formStatus}
                            onChange={(e) => setFormStatus(e.target.value)}
                            className={styles.select}
                        >
                            <option value="pending">Pendiente</option>
                            <option value="paid">Pagado</option>
                        </select>
                    </div>

                    <div className={styles.field}>
                        <label htmlFor="pay-receipt" className={styles.label}>
                            Comprobante (JPG, PNG, WEBP o PDF · máx. 5 MB)
                        </label>
                        <input
                            key={fileInputKey}
                            id="pay-receipt"
                            type="file"
                            accept=".jpg,.jpeg,.png,.webp,.pdf"
                            onChange={handleFileChange}
                            className={styles.fileInput}
                        />
                    </div>

                    <div className={styles.submitCell}>
                        <Button
                            type="submit"
                            disabled={isSubmitting || isLoading || !formStudentId}
                        >
                            {isSubmitting ? 'Guardando...' : 'Registrar pago'}
                        </Button>
                    </div>
                </form>
            </section>

            <section className={styles.panel} aria-labelledby="payments-list-heading">
                <div className={styles.toolbar}>
                    <div className={styles.toolbarTitle}>
                        <h2 id="payments-list-heading" className={styles.panelTitle}>
                            Historial de pagos
                        </h2>
                        <span className={`${styles.count} tabular`}>{payments.length} registros</span>
                    </div>

                    <div className={styles.filters}>
                        <select
                            aria-label="Filtrar por estado de pago"
                            value={statusFilter}
                            onChange={(e) => handleFilterChange({ nextStatus: e.target.value })}
                            className={styles.filterSelect}
                        >
                            <option value="">Todos los estados</option>
                            <option value="paid">Pagado</option>
                            <option value="pending">Pendiente</option>
                            <option value="rejected">Rechazado</option>
                        </select>

                        <select
                            aria-label="Filtrar por alumno"
                            value={studentFilter}
                            onChange={(e) => handleFilterChange({ nextStudent: e.target.value })}
                            className={styles.filterSelect}
                        >
                            <option value="">Todos los alumnos</option>
                            {students.map((student) => (
                                <option key={student.id} value={String(student.id)}>
                                    {student.user?.full_name}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                {isLoading ? (
                    <p className={styles.emptyText}>Cargando pagos...</p>
                ) : payments.length === 0 ? (
                    <p className={styles.emptyText}>No se encontraron pagos con los filtros seleccionados.</p>
                ) : (
                    <div className={styles.tableWrap}>
                        <table className={styles.table}>
                            <thead>
                                <tr>
                                    <th>Fecha</th>
                                    <th>Alumno</th>
                                    <th>Plan</th>
                                    <th>Monto</th>
                                    <th>Estado</th>
                                    <th>Comprobante</th>
                                    <th>Recordatorio</th>
                                    {isAdmin && <th>Revisión</th>}
                                </tr>
                            </thead>
                            <tbody>
                                {payments.map((payment) => {
                                    const meta = PAYMENT_STATUS_META[payment.status] || {
                                        label: payment.status,
                                        tone: 'neutral'
                                    };
                                    const student = payment.student;
                                    const whatsappUrl = buildWhatsAppReminderUrl({
                                        studentName: student?.user?.full_name,
                                        planName: student?.plan?.name,
                                        amount: payment.amount,
                                        dueDate: student?.due_date
                                    });

                                    return (
                                        <tr key={payment.id}>
                                            <td className="tabular">{formatDateTime(payment.paid_at)}</td>
                                            <td className={styles.primaryCell}>
                                                {student?.user?.full_name || `Alumno #${payment.id_student}`}
                                            </td>
                                            <td>{student?.plan?.name || '—'}</td>
                                            <td className={`${styles.primaryCell} tabular`}>
                                                {formatCurrency(payment.amount)}
                                            </td>
                                            <td>
                                                <StatusBadge label={meta.label} tone={meta.tone} />
                                            </td>
                                            <td>
                                                {payment.receipt_url ? (
                                                    <a
                                                        href={payment.receipt_url}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className={styles.linkAction}
                                                    >
                                                        Ver archivo
                                                    </a>
                                                ) : (
                                                    <span className={styles.mutedText}>—</span>
                                                )}
                                            </td>
                                            <td>
                                                {payment.status !== 'paid' ? (
                                                    <a
                                                        href={whatsappUrl}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className={styles.linkAction}
                                                    >
                                                        Enviar WhatsApp
                                                    </a>
                                                ) : (
                                                    <span className={styles.mutedText}>Al día</span>
                                                )}
                                            </td>
                                            {isAdmin && (
                                                <td>
                                                    <div className={styles.reviewActions}>
                                                        {payment.status !== 'paid' && (
                                                            <Button
                                                                variant="primary"
                                                                size="sm"
                                                                disabled={updatingPaymentId === payment.id}
                                                                onClick={() => handleReviewStatus(payment.id, 'paid')}
                                                            >
                                                                Aprobar
                                                            </Button>
                                                        )}
                                                        {payment.status !== 'rejected' && (
                                                            <Button
                                                                variant="ghost"
                                                                size="sm"
                                                                disabled={updatingPaymentId === payment.id}
                                                                onClick={() => handleReviewStatus(payment.id, 'rejected')}
                                                            >
                                                                Rechazar
                                                            </Button>
                                                        )}
                                                    </div>
                                                </td>
                                            )}
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>
        </main>
    );
}
