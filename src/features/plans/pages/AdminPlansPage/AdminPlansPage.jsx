// src/features/plans/pages/AdminPlansPage/AdminPlansPage.jsx

import { useCallback, useEffect, useState } from 'react';
import { formatCurrency } from '../../../../common/utils/formatters';
import { AlertBanner } from '../../../../common/components/ui/AlertBanner/AlertBanner';
import { Button } from '../../../../common/components/ui/Button/Button';
import {
    createPlan,
    deletePlan,
    fetchPlans,
    updatePlan
} from '../../services/plansService';
import styles from './AdminPlansPage.module.css';

const EMPTY_FORM = {
    name: '',
    price: '',
    duration_days: '30',
    max_capacity: '10'
};

export function AdminPlansPage() {
    const [plans, setPlans] = useState([]);
    const [form, setForm] = useState(EMPTY_FORM);
    const [editingId, setEditingId] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [deletingId, setDeletingId] = useState(null);
    const [feedback, setFeedback] = useState(null);

    const loadPlans = useCallback(async () => {
        const list = await fetchPlans();
        setPlans(list);
    }, []);

    useEffect(() => {
        let isCancelled = false;

        const init = async () => {
            setIsLoading(true);
            try {
                const list = await fetchPlans();
                if (!isCancelled) {
                    setPlans(list);
                }
            } catch (err) {
                if (!isCancelled) {
                    setFeedback({
                        tone: 'danger',
                        title: 'No se pudieron cargar los planes',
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

    const handleFieldChange = (field, value) => {
        setForm((prev) => ({ ...prev, [field]: value }));
    };

    const handleStartEdit = (plan) => {
        setEditingId(plan.id);
        setForm({
            name: plan.name,
            price: String(plan.price),
            duration_days: String(plan.duration_days),
            max_capacity: String(plan.max_capacity)
        });
        setFeedback(null);
    };

    const handleCancelEdit = () => {
        setEditingId(null);
        setForm(EMPTY_FORM);
        setFeedback(null);
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setFeedback(null);

        if (
            !form.name.trim() ||
            Number(form.price) <= 0 ||
            Number(form.duration_days) <= 0 ||
            Number(form.max_capacity) <= 0
        ) {
            setFeedback({
                tone: 'warning',
                title: 'Revisa los datos del plan',
                message: 'El nombre es obligatorio y el precio, vigencia y aforo deben ser mayores a cero.'
            });
            return;
        }

        setIsSubmitting(true);
        try {
            if (editingId) {
                await updatePlan(editingId, form);
                setFeedback({
                    tone: 'success',
                    title: 'Plan actualizado',
                    message: `Los cambios en "${form.name.trim()}" se guardaron correctamente.`
                });
            } else {
                await createPlan(form);
                setFeedback({
                    tone: 'success',
                    title: 'Plan creado',
                    message: `Se registró el plan "${form.name.trim()}".`
                });
            }
            setEditingId(null);
            setForm(EMPTY_FORM);
            await loadPlans();
        } catch (err) {
            setFeedback({
                tone: 'danger',
                title: editingId ? 'No se pudo actualizar el plan' : 'No se pudo crear el plan',
                message: err.message || 'Ocurrió un error al guardar el plan.'
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDelete = async (plan) => {
        const confirmed = window.confirm(
            `¿Eliminar el plan "${plan.name}"? Esta acción fallará si existen alumnos asociados a este plan.`
        );
        if (!confirmed) {
            return;
        }

        setFeedback(null);
        setDeletingId(plan.id);
        try {
            await deletePlan(plan.id);
            if (editingId === plan.id) {
                setEditingId(null);
                setForm(EMPTY_FORM);
            }
            setFeedback({
                tone: 'success',
                title: 'Plan eliminado',
                message: `Se eliminó "${plan.name}" del catálogo.`
            });
            await loadPlans();
        } catch (err) {
            setFeedback({
                tone: 'danger',
                title: 'No se pudo eliminar el plan',
                code: err.status ? `HTTP ${err.status}` : '',
                message:
                    err.message ||
                    'El plan tiene alumnos asociados o no puede eliminarse en este momento.'
            });
        } finally {
            setDeletingId(null);
        }
    };

    return (
        <main className={styles.page}>
            <header className={styles.header}>
                <h1 className={styles.title}>Gestión de planes</h1>
                <p className={styles.subtitle}>
                    Crea, actualiza y administra precios, vigencia y aforo máximo por turno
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

            <div className={styles.layout}>
                <section className={styles.panel} aria-labelledby="plan-form-heading">
                    <div className={styles.panelHeader}>
                        <h2 id="plan-form-heading" className={styles.panelTitle}>
                            {editingId ? 'Editar plan' : 'Nuevo plan'}
                        </h2>
                        {editingId && (
                            <Button variant="ghost" size="sm" onClick={handleCancelEdit}>
                                Cancelar
                            </Button>
                        )}
                    </div>

                    <form className={styles.form} onSubmit={handleSubmit} noValidate>
                        <div className={styles.field}>
                            <label htmlFor="plan-name" className={styles.label}>
                                Nombre del plan
                            </label>
                            <input
                                id="plan-name"
                                type="text"
                                required
                                value={form.name}
                                onChange={(e) => handleFieldChange('name', e.target.value)}
                                placeholder="Ej. Plan Funcional Pro"
                                className={styles.input}
                            />
                        </div>

                        <div className={styles.fieldRow}>
                            <div className={styles.field}>
                                <label htmlFor="plan-price" className={styles.label}>
                                    Precio (S/)
                                </label>
                                <input
                                    id="plan-price"
                                    type="number"
                                    step="0.01"
                                    min="1"
                                    required
                                    value={form.price}
                                    onChange={(e) => handleFieldChange('price', e.target.value)}
                                    placeholder="150.00"
                                    className={styles.input}
                                />
                            </div>

                            <div className={styles.field}>
                                <label htmlFor="plan-duration" className={styles.label}>
                                    Vigencia (días)
                                </label>
                                <input
                                    id="plan-duration"
                                    type="number"
                                    min="1"
                                    required
                                    value={form.duration_days}
                                    onChange={(e) => handleFieldChange('duration_days', e.target.value)}
                                    className={styles.input}
                                />
                            </div>
                        </div>

                        <div className={styles.field}>
                            <label htmlFor="plan-capacity" className={styles.label}>
                                Aforo máximo por turno
                            </label>
                            <input
                                id="plan-capacity"
                                type="number"
                                min="1"
                                required
                                value={form.max_capacity}
                                onChange={(e) => handleFieldChange('max_capacity', e.target.value)}
                                className={styles.input}
                            />
                        </div>

                        <Button type="submit" fullWidth disabled={isSubmitting}>
                            {isSubmitting
                                ? 'Guardando...'
                                : editingId
                                    ? 'Guardar cambios'
                                    : 'Crear plan'}
                        </Button>
                    </form>
                </section>

                <section className={styles.panel} aria-labelledby="plans-table-heading">
                    <div className={styles.panelHeader}>
                        <h2 id="plans-table-heading" className={styles.panelTitle}>
                            Planes registrados
                        </h2>
                        <span className={`${styles.count} tabular`}>{plans.length} planes</span>
                    </div>

                    {isLoading ? (
                        <p className={styles.emptyText}>Cargando catálogo...</p>
                    ) : plans.length === 0 ? (
                        <p className={styles.emptyText}>No hay planes creados todavía.</p>
                    ) : (
                        <div className={styles.tableWrap}>
                            <table className={styles.table}>
                                <thead>
                                    <tr>
                                        <th>Plan</th>
                                        <th>Precio</th>
                                        <th>Vigencia</th>
                                        <th>Aforo / turno</th>
                                        <th>Acciones</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {plans.map((plan) => (
                                        <tr
                                            key={plan.id}
                                            className={editingId === plan.id ? styles.activeRow : ''}
                                        >
                                            <td className={styles.primaryCell}>{plan.name}</td>
                                            <td className="tabular">{formatCurrency(plan.price)}</td>
                                            <td className="tabular">{plan.duration_days} días</td>
                                            <td className="tabular">{plan.max_capacity} cupos</td>
                                            <td>
                                                <div className={styles.rowActions}>
                                                    <Button
                                                        variant="secondary"
                                                        size="sm"
                                                        onClick={() => handleStartEdit(plan)}
                                                    >
                                                        Editar
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        disabled={deletingId === plan.id}
                                                        onClick={() => handleDelete(plan)}
                                                    >
                                                        {deletingId === plan.id ? 'Eliminando...' : 'Eliminar'}
                                                    </Button>
                                                </div>
                                            </td>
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
