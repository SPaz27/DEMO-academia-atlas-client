// src/features/students/pages/AdminStudentsPage/AdminStudentsPage.jsx

import { useCallback, useEffect, useState } from 'react';
import {
    STUDENT_STATUS_META,
    buildWhatsAppReminderUrl,
    formatDate
} from '../../../../common/utils/formatters';
import { AlertBanner } from '../../../../common/components/ui/AlertBanner/AlertBanner';
import { Button } from '../../../../common/components/ui/Button/Button';
import { StatusBadge } from '../../../../common/components/ui/StatusBadge/StatusBadge';
import { fetchPlans } from '../../../plans/services/plansService';
import {
    createStudent,
    deleteStudent,
    fetchStudents,
    updateStudent
} from '../../services/studentsService';
import styles from './AdminStudentsPage.module.css';

const UPCOMING_REMINDER_DAYS = 5;

const getDaysUntilDue = (dueDate) => {
    if (!dueDate) {
        return null;
    }
    const today = new Date();
    const todayUtc = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate());
    const parts = String(dueDate).split('-').map(Number);
    if (parts.length !== 3 || parts.some(Number.isNaN)) {
        return null;
    }
    const dueUtc = Date.UTC(parts[0], parts[1] - 1, parts[2]);
    return Math.floor((dueUtc - todayUtc) / (1000 * 60 * 60 * 24));
};

const EMPTY_CREATE_FORM = {
    full_name: '',
    email: '',
    password: '',
    id_plan: '',
    status: 'active',
    due_date: ''
};

export function AdminStudentsPage() {
    const [students, setStudents] = useState([]);
    const [plans, setPlans] = useState([]);
    const [statusFilter, setStatusFilter] = useState('');

    const [createForm, setCreateForm] = useState(EMPTY_CREATE_FORM);
    const [editingStudent, setEditingStudent] = useState(null);
    const [editForm, setEditForm] = useState({ id_plan: '', status: 'active', due_date: '' });

    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [deletingId, setDeletingId] = useState(null);
    const [feedback, setFeedback] = useState(null);

    const loadStudents = useCallback(async (status = '') => {
        const list = await fetchStudents({ status });
        setStudents(list);
    }, []);

    useEffect(() => {
        let isCancelled = false;

        const init = async () => {
            setIsLoading(true);
            try {
                const [studentsData, plansData] = await Promise.all([
                    fetchStudents(),
                    fetchPlans()
                ]);
                if (!isCancelled) {
                    setStudents(studentsData);
                    setPlans(plansData);
                    if (plansData.length > 0) {
                        setCreateForm((prev) => ({
                            ...prev,
                            id_plan: prev.id_plan || String(plansData[0].id)
                        }));
                    }
                }
            } catch (err) {
                if (!isCancelled) {
                    setFeedback({
                        tone: 'danger',
                        title: 'Error al cargar alumnos',
                        message: err.message
                    });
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

    const handleFilterChange = async (nextStatus) => {
        setStatusFilter(nextStatus);
        setFeedback(null);
        try {
            await loadStudents(nextStatus);
        } catch (err) {
            setFeedback({
                tone: 'danger',
                title: 'No se pudo filtrar el listado',
                message: err.message
            });
        }
    };

    const handleCreateSubmit = async (event) => {
        event.preventDefault();
        setFeedback(null);

        if (
            !createForm.full_name.trim() ||
            !createForm.email.trim() ||
            createForm.password.length < 8 ||
            !createForm.id_plan
        ) {
            setFeedback({
                tone: 'warning',
                title: 'Datos incompletos',
                message: 'Completa nombre, correo, plan y una contraseña de al menos 8 caracteres.'
            });
            return;
        }

        setIsSubmitting(true);
        try {
            await createStudent(createForm);
            setCreateForm({
                ...EMPTY_CREATE_FORM,
                id_plan: plans[0]?.id ? String(plans[0].id) : ''
            });
            setFeedback({
                tone: 'success',
                title: 'Alumno registrado',
                message: 'La cuenta y matrícula del alumno fueron creadas correctamente.'
            });
            await loadStudents(statusFilter);
        } catch (err) {
            setFeedback({
                tone: 'danger',
                title: 'No se pudo crear el alumno',
                code: err.status ? `HTTP ${err.status}` : '',
                message: err.message || 'Ocurrió un error al registrar al alumno.'
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleStartEdit = (student) => {
        setEditingStudent(student);
        setEditForm({
            id_plan: String(student.id_plan),
            status: student.status,
            due_date: student.due_date || ''
        });
        setFeedback(null);
    };

    const handleCancelEdit = () => {
        setEditingStudent(null);
        setFeedback(null);
    };

    const handleEditSubmit = async (event) => {
        event.preventDefault();
        if (!editingStudent) {
            return;
        }

        setFeedback(null);
        setIsSubmitting(true);
        try {
            await updateStudent(editingStudent.id, editForm);
            setFeedback({
                tone: 'success',
                title: 'Alumno actualizado',
                message: `Se guardaron los cambios de ${editingStudent.user?.full_name}.`
            });
            setEditingStudent(null);
            await loadStudents(statusFilter);
        } catch (err) {
            setFeedback({
                tone: 'danger',
                title: 'No se pudo actualizar el alumno',
                message: err.message || 'Error al guardar los cambios.'
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDelete = async (student) => {
        const confirmed = window.confirm(
            `¿Eliminar la matrícula de "${student.user?.full_name}"? Esta acción puede fallar si existen pagos o asistencias asociadas.`
        );
        if (!confirmed) {
            return;
        }

        setFeedback(null);
        setDeletingId(student.id);
        try {
            await deleteStudent(student.id);
            if (editingStudent?.id === student.id) {
                setEditingStudent(null);
            }
            setFeedback({
                tone: 'success',
                title: 'Alumno eliminado',
                message: `Se eliminó el registro de ${student.user?.full_name}.`
            });
            await loadStudents(statusFilter);
        } catch (err) {
            setFeedback({
                tone: 'danger',
                title: 'No se pudo eliminar el alumno',
                code: err.status ? `HTTP ${err.status}` : '',
                message:
                    err.message ||
                    'El alumno tiene pagos o asistencias registradas y no puede eliminarse.'
            });
        } finally {
            setDeletingId(null);
        }
    };

    return (
        <main className={styles.page}>
            <header className={styles.header}>
                <h1 className={styles.title}>Gestión de alumnos</h1>
                <p className={styles.subtitle}>
                    Administra matrículas, planes asignados, estados de morosidad y recordatorios de pago por WhatsApp
                </p>
            </header>

            {feedback && (
                <AlertBanner
                    tone={feedback.tone}
                    title={feedback.title}
                    code={feedback.code}
                    message={feedback.message}
                />
            )}

            <section className={styles.panel} aria-labelledby="student-form-heading">
                <div className={styles.panelHeader}>
                    <h2 id="student-form-heading" className={styles.panelTitle}>
                        {editingStudent
                            ? `Editar matrícula: ${editingStudent.user?.full_name}`
                            : 'Registrar nuevo alumno'}
                    </h2>
                    {editingStudent && (
                        <Button variant="ghost" size="sm" onClick={handleCancelEdit}>
                            Cancelar edición
                        </Button>
                    )}
                </div>

                {editingStudent ? (
                    <form className={styles.formGrid} onSubmit={handleEditSubmit} noValidate>
                        <div className={styles.field}>
                            <label htmlFor="edit-plan" className={styles.label}>
                                Plan
                            </label>
                            <select
                                id="edit-plan"
                                value={editForm.id_plan}
                                onChange={(e) => setEditForm((prev) => ({ ...prev, id_plan: e.target.value }))}
                                className={styles.select}
                            >
                                {plans.map((plan) => (
                                    <option key={plan.id} value={String(plan.id)}>
                                        {plan.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className={styles.field}>
                            <label htmlFor="edit-status" className={styles.label}>
                                Estado
                            </label>
                            <select
                                id="edit-status"
                                value={editForm.status}
                                onChange={(e) => setEditForm((prev) => ({ ...prev, status: e.target.value }))}
                                className={styles.select}
                            >
                                <option value="active">Activo</option>
                                <option value="delinquent">Moroso</option>
                                <option value="inactive">Inactivo</option>
                            </select>
                        </div>

                        <div className={styles.field}>
                            <label htmlFor="edit-due-date" className={styles.label}>
                                Fecha de vencimiento
                            </label>
                            <input
                                id="edit-due-date"
                                type="date"
                                value={editForm.due_date}
                                onChange={(e) => setEditForm((prev) => ({ ...prev, due_date: e.target.value }))}
                                className={styles.input}
                            />
                        </div>

                        <div className={styles.submitCell}>
                            <Button type="submit" disabled={isSubmitting}>
                                {isSubmitting ? 'Guardando...' : 'Guardar cambios'}
                            </Button>
                        </div>
                    </form>
                ) : (
                    <form className={styles.formGrid} onSubmit={handleCreateSubmit} noValidate>
                        <div className={styles.field}>
                            <label htmlFor="st-name" className={styles.label}>
                                Nombre completo
                            </label>
                            <input
                                id="st-name"
                                type="text"
                                required
                                value={createForm.full_name}
                                onChange={(e) => setCreateForm((prev) => ({ ...prev, full_name: e.target.value }))}
                                placeholder="Ej. Andrés Salazar"
                                className={styles.input}
                            />
                        </div>

                        <div className={styles.field}>
                            <label htmlFor="st-email" className={styles.label}>
                                Correo electrónico
                            </label>
                            <input
                                id="st-email"
                                type="email"
                                required
                                value={createForm.email}
                                onChange={(e) => setCreateForm((prev) => ({ ...prev, email: e.target.value }))}
                                placeholder="alumno@academiaatlas.com"
                                className={styles.input}
                            />
                        </div>

                        <div className={styles.field}>
                            <label htmlFor="st-password" className={styles.label}>
                                Contraseña inicial
                            </label>
                            <input
                                id="st-password"
                                type="password"
                                required
                                minLength={8}
                                value={createForm.password}
                                onChange={(e) => setCreateForm((prev) => ({ ...prev, password: e.target.value }))}
                                placeholder="Mínimo 8 caracteres"
                                className={styles.input}
                            />
                        </div>

                        <div className={styles.field}>
                            <label htmlFor="st-plan" className={styles.label}>
                                Plan
                            </label>
                            <select
                                id="st-plan"
                                value={createForm.id_plan}
                                onChange={(e) => setCreateForm((prev) => ({ ...prev, id_plan: e.target.value }))}
                                className={styles.select}
                                disabled={plans.length === 0}
                            >
                                {plans.map((plan) => (
                                    <option key={plan.id} value={String(plan.id)}>
                                        {plan.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className={styles.field}>
                            <label htmlFor="st-status" className={styles.label}>
                                Estado inicial
                            </label>
                            <select
                                id="st-status"
                                value={createForm.status}
                                onChange={(e) => setCreateForm((prev) => ({ ...prev, status: e.target.value }))}
                                className={styles.select}
                            >
                                <option value="active">Activo</option>
                                <option value="delinquent">Moroso</option>
                                <option value="inactive">Inactivo</option>
                            </select>
                        </div>

                        <div className={styles.field}>
                            <label htmlFor="st-due-date" className={styles.label}>
                                Vencimiento (opcional)
                            </label>
                            <input
                                id="st-due-date"
                                type="date"
                                value={createForm.due_date}
                                onChange={(e) => setCreateForm((prev) => ({ ...prev, due_date: e.target.value }))}
                                className={styles.input}
                            />
                        </div>

                        <div className={styles.submitCell}>
                            <Button type="submit" disabled={isSubmitting || plans.length === 0}>
                                {isSubmitting ? 'Registrando...' : 'Crear alumno'}
                            </Button>
                        </div>
                    </form>
                )}
            </section>

            <section className={styles.panel} aria-labelledby="students-list-heading">
                <div className={styles.toolbar}>
                    <div className={styles.toolbarTitle}>
                        <h2 id="students-list-heading" className={styles.panelTitle}>
                            Alumnos matriculados
                        </h2>
                        <span className={`${styles.count} tabular`}>{students.length} registros</span>
                    </div>

                    <select
                        aria-label="Filtrar alumnos por estado"
                        value={statusFilter}
                        onChange={(e) => handleFilterChange(e.target.value)}
                        className={styles.filterSelect}
                    >
                        <option value="">Todos los estados</option>
                        <option value="active">Activos</option>
                        <option value="delinquent">Morosos</option>
                        <option value="inactive">Inactivos</option>
                    </select>
                </div>

                {isLoading ? (
                    <p className={styles.emptyText}>Cargando matrículas...</p>
                ) : students.length === 0 ? (
                    <p className={styles.emptyText}>No se encontraron alumnos con el filtro seleccionado.</p>
                ) : (
                    <div className={styles.tableWrap}>
                        <table className={styles.table}>
                            <thead>
                                <tr>
                                    <th>Alumno</th>
                                    <th>Plan</th>
                                    <th>Vencimiento</th>
                                    <th>Estado</th>
                                    <th>Recordatorio</th>
                                    <th>Acciones</th>
                                </tr>
                            </thead>
                            <tbody>
                                {students.map((student) => {
                                    const meta = STUDENT_STATUS_META[student.status] || {
                                        label: student.status,
                                        tone: 'neutral'
                                    };
                                    const daysUntilDue = getDaysUntilDue(student.due_date);
                                    const isSoonToExpire =
                                        daysUntilDue !== null &&
                                        daysUntilDue >= 0 &&
                                        daysUntilDue <= UPCOMING_REMINDER_DAYS;
                                    const needsReminder =
                                        student.delinquency?.is_delinquent || isSoonToExpire;

                                    const whatsappUrl = buildWhatsAppReminderUrl({
                                        studentName: student.user?.full_name,
                                        planName: student.plan?.name,
                                        amount: student.plan?.price,
                                        dueDate: student.due_date
                                    });

                                    return (
                                        <tr
                                            key={student.id}
                                            className={editingStudent?.id === student.id ? styles.activeRow : ''}
                                        >
                                            <td>
                                                <div className={styles.primaryCell}>
                                                    {student.user?.full_name}
                                                </div>
                                                <div className={styles.secondaryText}>
                                                    {student.user?.email}
                                                </div>
                                            </td>
                                            <td>{student.plan?.name || '—'}</td>
                                            <td>
                                                <div className="tabular">{formatDate(student.due_date)}</div>
                                                {student.delinquency?.overdue_days > 0 ? (
                                                    <div className={`${styles.overdueNote} tabular`}>
                                                        {student.delinquency.overdue_days} días de atraso
                                                    </div>
                                                ) : isSoonToExpire ? (
                                                    <div className={`${styles.upcomingNote} tabular`}>
                                                        Vence en {daysUntilDue} {daysUntilDue === 1 ? 'día' : 'días'}
                                                    </div>
                                                ) : null}
                                            </td>
                                            <td>
                                                <StatusBadge label={meta.label} tone={meta.tone} />
                                            </td>
                                            <td>
                                                {needsReminder ? (
                                                    <a
                                                        href={whatsappUrl}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className={styles.whatsappLink}
                                                    >
                                                        WhatsApp
                                                    </a>
                                                ) : (
                                                    <span className={styles.mutedText}>Al día</span>
                                                )}
                                            </td>
                                            <td>
                                                <div className={styles.rowActions}>
                                                    <Button
                                                        variant="secondary"
                                                        size="sm"
                                                        onClick={() => handleStartEdit(student)}
                                                    >
                                                        Editar
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        disabled={deletingId === student.id}
                                                        onClick={() => handleDelete(student)}
                                                    >
                                                        {deletingId === student.id ? 'Eliminando...' : 'Eliminar'}
                                                    </Button>
                                                </div>
                                            </td>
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
