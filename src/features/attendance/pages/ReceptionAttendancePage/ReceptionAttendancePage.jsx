// src/features/attendance/pages/ReceptionAttendancePage/ReceptionAttendancePage.jsx

import { useCallback, useEffect, useState } from 'react';
import {
    SESSION_SLOTS,
    STUDENT_STATUS_META,
    buildWhatsAppReminderUrl,
    formatDateTime,
    getTodayIsoDate
} from '../../../../common/utils/formatters';
import { AlertBanner } from '../../../../common/components/ui/AlertBanner/AlertBanner';
import { Button } from '../../../../common/components/ui/Button/Button';
import { StatusBadge } from '../../../../common/components/ui/StatusBadge/StatusBadge';
import { fetchStudents } from '../../../students/services/studentsService';
import {
    fetchAttendances,
    fetchCapacityStatus,
    registerCheckIn
} from '../../services/attendanceService';
import styles from './ReceptionAttendancePage.module.css';

export function ReceptionAttendancePage() {
    const [selectedDate, setSelectedDate] = useState(getTodayIsoDate);
    const [students, setStudents] = useState([]);
    const [selectedStudentId, setSelectedStudentId] = useState('');
    const [selectedSlot, setSelectedSlot] = useState(SESSION_SLOTS[1]);
    const [capacityList, setCapacityList] = useState([]);
    const [attendances, setAttendances] = useState([]);

    const [isLoading, setIsLoading] = useState(true);
    const [loadError, setLoadError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [feedback, setFeedback] = useState(null);

    const loadBoard = useCallback(async (slot, date) => {
        const [capacityData, attendanceData] = await Promise.all([
            fetchCapacityStatus({ session_slot: slot, date }),
            fetchAttendances({ date })
        ]);
        setCapacityList(capacityData);
        setAttendances(attendanceData);
    }, []);

    useEffect(() => {
        let isCancelled = false;

        const init = async () => {
            setIsLoading(true);
            setLoadError('');
            try {
                const today = getTodayIsoDate();
                const [studentsData, capacityData, attendanceData] = await Promise.all([
                    fetchStudents(),
                    fetchCapacityStatus({ session_slot: SESSION_SLOTS[1], date: today }),
                    fetchAttendances({ date: today })
                ]);
                if (!isCancelled) {
                    setStudents(studentsData);
                    if (studentsData.length > 0) {
                        setSelectedStudentId(String(studentsData[0].id));
                    }
                    setCapacityList(capacityData);
                    setAttendances(attendanceData);
                }
            } catch (err) {
                if (!isCancelled) {
                    setLoadError(err.message || 'No se pudo cargar la información de recepción.');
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

    const handleSlotChange = async (nextSlot) => {
        setSelectedSlot(nextSlot);
        setFeedback(null);
        try {
            const capacityData = await fetchCapacityStatus({
                session_slot: nextSlot,
                date: selectedDate
            });
            setCapacityList(capacityData);
        } catch (err) {
            setLoadError(err.message || 'No se pudo actualizar el aforo del turno.');
        }
    };

    const handleDateChange = async (nextDate) => {
        setSelectedDate(nextDate);
        setLoadError('');
        try {
            await loadBoard(selectedSlot, nextDate);
        } catch (err) {
            setLoadError(err.message || 'No se pudo cargar el aforo para la fecha seleccionada.');
        }
    };

    const selectedStudent = students.find((item) => String(item.id) === selectedStudentId) || null;

    const handleCheckIn = async (event) => {
        event.preventDefault();
        setFeedback(null);

        if (!selectedStudentId || !selectedSlot) {
            setFeedback({
                tone: 'warning',
                title: 'Datos incompletos',
                message: 'Selecciona un alumno y un turno para registrar la asistencia.'
            });
            return;
        }

        setIsSubmitting(true);
        try {
            const result = await registerCheckIn({
                id_student: Number(selectedStudentId),
                session_slot: selectedSlot
            });

            const cap = result.data?.capacity;
            const capacitySummary = cap
                ? ` Aforo actual en ${cap.plan_name} (${cap.session_slot}): ${cap.current_count}/${cap.max_capacity}.`
                : '';

            setFeedback({
                tone: 'success',
                title: 'Check-in registrado',
                code: cap ? `${cap.current_count}/${cap.max_capacity}` : '201',
                message: `${result.message || 'Asistencia registrada correctamente.'}${capacitySummary}`
            });

            await loadBoard(selectedSlot, selectedDate);
        } catch (err) {
            if (err.status === 403) {
                setFeedback({
                    tone: 'danger',
                    title: 'Ingreso bloqueado por morosidad o inactividad',
                    code: 'Bloqueo 403',
                    message: err.message,
                    blockedStudent: selectedStudent
                });
            } else if (err.status === 409) {
                setFeedback({
                    tone: 'warning',
                    title: 'Ingreso bloqueado por aforo completo',
                    code: 'Cupo lleno 409',
                    message: err.message
                });
            } else {
                setFeedback({
                    tone: 'danger',
                    title: 'No se pudo registrar el check-in',
                    message: err.message || 'Error inesperado al validar el ingreso.'
                });
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <main className={styles.page}>
            <header className={styles.header}>
                <div>
                    <h1 className={styles.title}>Control de asistencias y aforo</h1>
                    <p className={styles.subtitle}>
                        Registro de ingresos por turno con validación automática de morosidad y cupo máximo
                    </p>
                </div>
                <div className={styles.dateControl}>
                    <label htmlFor="attendance-date" className={styles.dateLabel}>
                        Fecha consultada
                    </label>
                    <input
                        id="attendance-date"
                        type="date"
                        value={selectedDate}
                        onChange={(e) => handleDateChange(e.target.value)}
                        className={styles.dateInput}
                    />
                </div>
            </header>

            {loadError && (
                <AlertBanner
                    tone="danger"
                    title="Error de carga"
                    message={loadError}
                />
            )}

            <div className={styles.topGrid}>
                <section className={styles.panel} aria-labelledby="checkin-heading">
                    <h2 id="checkin-heading" className={styles.panelTitle}>
                        Registrar check-in
                    </h2>

                    {feedback && (
                        <AlertBanner
                            tone={feedback.tone}
                            title={feedback.title}
                            code={feedback.code}
                            message={feedback.message}
                            action={
                                feedback.blockedStudent ? (
                                    <a
                                        href={buildWhatsAppReminderUrl({
                                            studentName: feedback.blockedStudent.user?.full_name,
                                            planName: feedback.blockedStudent.plan?.name,
                                            amount: feedback.blockedStudent.plan?.price,
                                            dueDate: feedback.blockedStudent.due_date
                                        })}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className={styles.whatsappButton}
                                    >
                                        Recordar pago
                                    </a>
                                ) : null
                            }
                        />
                    )}

                    <form className={styles.form} onSubmit={handleCheckIn} noValidate>
                        <div className={styles.field}>
                            <label htmlFor="checkin-student" className={styles.label}>
                                Alumno
                            </label>
                            <select
                                id="checkin-student"
                                value={selectedStudentId}
                                onChange={(e) => {
                                    setSelectedStudentId(e.target.value);
                                    setFeedback(null);
                                }}
                                className={styles.select}
                                disabled={isLoading || students.length === 0}
                            >
                                {students.length === 0 ? (
                                    <option value="">Sin alumnos disponibles</option>
                                ) : (
                                    students.map((student) => {
                                        const meta = STUDENT_STATUS_META[student.status] || { label: student.status };
                                        return (
                                            <option key={student.id} value={String(student.id)}>
                                                {student.user?.full_name} — {student.plan?.name} ({meta.label})
                                            </option>
                                        );
                                    })
                                )}
                            </select>
                        </div>

                        <div className={styles.field}>
                            <label htmlFor="checkin-slot" className={styles.label}>
                                Turno de sesión
                            </label>
                            <select
                                id="checkin-slot"
                                value={selectedSlot}
                                onChange={(e) => handleSlotChange(e.target.value)}
                                className={styles.select}
                            >
                                {SESSION_SLOTS.map((slot) => (
                                    <option key={slot} value={slot}>
                                        {slot}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {selectedStudent && (
                            <div className={styles.studentPreview}>
                                <div className={styles.previewRow}>
                                    <span className={styles.previewLabel}>Estado de cuenta</span>
                                    <StatusBadge
                                        label={STUDENT_STATUS_META[selectedStudent.status]?.label || selectedStudent.status}
                                        tone={STUDENT_STATUS_META[selectedStudent.status]?.tone || 'neutral'}
                                    />
                                </div>
                                <div className={styles.previewRow}>
                                    <span className={styles.previewLabel}>Plan</span>
                                    <span className={styles.previewValue}>{selectedStudent.plan?.name}</span>
                                </div>
                                <div className={styles.previewRow}>
                                    <span className={styles.previewLabel}>Atraso</span>
                                    <span className={`${styles.previewValue} tabular`}>
                                        {selectedStudent.delinquency?.overdue_days || 0} días
                                    </span>
                                </div>
                            </div>
                        )}

                        <Button
                            type="submit"
                            size="lg"
                            fullWidth
                            disabled={isSubmitting || isLoading || !selectedStudentId}
                        >
                            {isSubmitting ? 'Validando ingreso...' : 'Validar y registrar check-in'}
                        </Button>
                    </form>
                </section>

                <section className={styles.panel} aria-labelledby="capacity-heading">
                    <div className={styles.panelHeader}>
                        <h2 id="capacity-heading" className={styles.panelTitle}>
                            Aforo del turno {selectedSlot}
                        </h2>
                        <span className={`${styles.panelMeta} tabular`}>{selectedDate}</span>
                    </div>

                    {isLoading ? (
                        <p className={styles.emptyText}>Consultando aforo actual...</p>
                    ) : capacityList.length === 0 ? (
                        <p className={styles.emptyText}>No hay datos de aforo para este turno.</p>
                    ) : (
                        <ul className={styles.capacityList}>
                            {capacityList.map((entry) => {
                                const percent = entry.max_capacity > 0
                                    ? Math.min(100, Math.round((entry.current_count / entry.max_capacity) * 100))
                                    : 0;
                                return (
                                    <li key={`${entry.session_slot}-${entry.id_plan}`} className={styles.capacityCard}>
                                        <div className={styles.capacityTop}>
                                            <span className={styles.planName}>{entry.plan_name}</span>
                                            <StatusBadge
                                                label={entry.is_full ? 'Aforo lleno' : `${entry.available_spots} libres`}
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
                                                Ocupación: {entry.current_count}/{entry.max_capacity}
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

            <section className={styles.panel} aria-labelledby="today-attendances-heading">
                <div className={styles.panelHeader}>
                    <h2 id="today-attendances-heading" className={styles.panelTitle}>
                        Asistencias registradas ({selectedDate})
                    </h2>
                    <span className={`${styles.panelMeta} tabular`}>{attendances.length} registros</span>
                </div>

                {attendances.length === 0 ? (
                    <p className={styles.emptyText}>No se han registrado ingresos en la fecha actual.</p>
                ) : (
                    <div className={styles.tableWrap}>
                        <table className={styles.table}>
                            <thead>
                                <tr>
                                    <th>Hora</th>
                                    <th>Alumno</th>
                                    <th>Plan</th>
                                    <th>Turno</th>
                                </tr>
                            </thead>
                            <tbody>
                                {attendances.map((item) => (
                                    <tr key={item.id}>
                                        <td className="tabular">{formatDateTime(item.checked_in_at)}</td>
                                        <td className={styles.primaryCell}>
                                            {item.student?.user?.full_name || `Alumno #${item.id_student}`}
                                        </td>
                                        <td>{item.student?.plan?.name || '—'}</td>
                                        <td className={`${styles.primaryCell} tabular`}>{item.session_slot}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>
        </main>
    );
}
