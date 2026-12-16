// src/features/public-enrollment/components/EnrollmentForm/EnrollmentForm.jsx

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../../common/hooks/useAuth';
import { formatCurrency } from '../../../../common/utils/formatters';
import { AlertBanner } from '../../../../common/components/ui/AlertBanner/AlertBanner';
import { Button } from '../../../../common/components/ui/Button/Button';
import { registerPublicStudent } from '../../services/publicEnrollmentService';
import styles from './EnrollmentForm.module.css';

export function EnrollmentForm({ plans = [], selectedPlanId = '', onPlanChange }) {
    const { applySession } = useAuth();
    const navigate = useNavigate();

    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const activePlanId = selectedPlanId || (plans[0]?.id ? String(plans[0].id) : '');

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError('');

        if (!fullName.trim() || !email.trim() || !password || !activePlanId) {
            setError('Completa todos los campos y selecciona un plan para registrar tu inscripción.');
            return;
        }

        if (password.length < 8) {
            setError('La contraseña debe tener al menos 8 caracteres.');
            return;
        }

        setIsSubmitting(true);
        try {
            const session = await registerPublicStudent({
                full_name: fullName.trim(),
                email: email.trim(),
                password,
                id_plan: Number(activePlanId)
            });
            applySession(session);
            navigate('/mi-cuenta', { replace: true });
        } catch (err) {
            setError(err.message || 'No se pudo completar la inscripción.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <form className={styles.form} onSubmit={handleSubmit} noValidate>
            {error && (
                <AlertBanner
                    tone="danger"
                    title="Error en la inscripción"
                    message={error}
                />
            )}

            <div className={styles.grid}>
                <div className={styles.field}>
                    <label htmlFor="enroll-name" className={styles.label}>
                        Nombre completo
                    </label>
                    <input
                        id="enroll-name"
                        name="full_name"
                        type="text"
                        autoComplete="name"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Ej. Sofía Navarro"
                        className={styles.input}
                    />
                </div>

                <div className={styles.field}>
                    <label htmlFor="enroll-email" className={styles.label}>
                        Correo electrónico
                    </label>
                    <input
                        id="enroll-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="correo@ejemplo.com"
                        className={styles.input}
                    />
                </div>

                <div className={styles.field}>
                    <label htmlFor="enroll-password" className={styles.label}>
                        Contraseña (mínimo 8 caracteres)
                    </label>
                    <input
                        id="enroll-password"
                        name="password"
                        type="password"
                        autoComplete="new-password"
                        required
                        minLength={8}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Crea una contraseña segura"
                        className={styles.input}
                    />
                </div>

                <div className={styles.field}>
                    <label htmlFor="enroll-plan" className={styles.label}>
                        Plan deportivo
                    </label>
                    <select
                        id="enroll-plan"
                        name="id_plan"
                        required
                        value={activePlanId}
                        onChange={(e) => onPlanChange(e.target.value)}
                        className={styles.select}
                        disabled={plans.length === 0}
                    >
                        {plans.length === 0 ? (
                            <option value="">Cargando planes...</option>
                        ) : (
                            plans.map((plan) => (
                                <option key={plan.id} value={String(plan.id)}>
                                    {plan.name} — {formatCurrency(plan.price)} ({plan.max_capacity} cupos/turno)
                                </option>
                            ))
                        )}
                    </select>
                </div>
            </div>

            <div className={styles.footer}>
                <p className={styles.hint}>
                    Al inscribirte se crea tu cuenta de alumno y podrás consultar tu plan, pagos y asistencias.
                </p>
                <Button
                    type="submit"
                    size="lg"
                    disabled={isSubmitting || plans.length === 0}
                >
                    {isSubmitting ? 'Registrando inscripción...' : 'Completar inscripción'}
                </Button>
            </div>
        </form>
    );
}
