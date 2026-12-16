// src/features/public-enrollment/pages/PublicEnrollmentPage/PublicEnrollmentPage.jsx

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { formatCurrency } from '../../../../common/utils/formatters';
import { AlertBanner } from '../../../../common/components/ui/AlertBanner/AlertBanner';
import { PlanCard } from '../../components/PlanCard/PlanCard';
import { EnrollmentForm } from '../../components/EnrollmentForm/EnrollmentForm';
import { fetchPublicPlans } from '../../services/publicEnrollmentService';
import styles from './PublicEnrollmentPage.module.css';

export function PublicEnrollmentPage() {
    const [plans, setPlans] = useState([]);
    const [selectedPlanId, setSelectedPlanId] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        let isCancelled = false;

        const loadPlans = async () => {
            setIsLoading(true);
            setError('');
            try {
                const list = await fetchPublicPlans();
                if (!isCancelled) {
                    setPlans(list);
                    if (list.length > 0) {
                        setSelectedPlanId(String(list[0].id));
                    }
                }
            } catch (err) {
                if (!isCancelled) {
                    setError(err.message || 'No se pudieron cargar los planes disponibles.');
                }
            } finally {
                if (!isCancelled) {
                    setIsLoading(false);
                }
            }
        };

        loadPlans();

        return () => {
            isCancelled = true;
        };
    }, []);

    const handleSelectPlan = (planId) => {
        setSelectedPlanId(String(planId));
        const section = document.getElementById('inscripcion');
        if (section) {
            section.scrollIntoView({ behavior: 'smooth' });
        }
    };

    const maxCapacityAcrossPlans = plans.reduce(
        (acc, plan) => Math.max(acc, Number(plan.max_capacity) || 0),
        1
    );

    return (
        <main className={styles.page}>
            <section className={styles.hero} aria-labelledby="hero-heading">
                <div className={styles.heroCopy}>
                    <h1 id="hero-heading" className={styles.heroTitle}>
                        Entrenamiento con cupo controlado por turno
                    </h1>
                    <p className={styles.heroLead}>
                        Consulta los planes activos de Academia Atlas, revisa el aforo máximo por sesión y registra tu inscripción inicial en minutos.
                    </p>
                    <div className={styles.heroActions}>
                        <a href="#inscripcion" className={styles.primaryAction}>
                            Inscribirme ahora
                        </a>
                        <Link to="/iniciar-sesion" className={styles.secondaryAction}>
                            Ya tengo cuenta
                        </Link>
                    </div>
                </div>

                <aside className={styles.capacityPanel} aria-label="Resumen de cupos por plan">
                    <div className={styles.panelHeader}>
                        <span className={styles.panelTitle}>Aforo configurado por turno</span>
                        <span className={`${styles.panelMeta} tabular`}>
                            {plans.length} {plans.length === 1 ? 'plan' : 'planes'}
                        </span>
                    </div>

                    {isLoading ? (
                        <p className={styles.panelEmpty}>Cargando cupos disponibles...</p>
                    ) : plans.length === 0 ? (
                        <p className={styles.panelEmpty}>No hay planes publicados en este momento.</p>
                    ) : (
                        <ul className={styles.capacityList}>
                            {plans.map((plan) => {
                                const ratio = Math.min(
                                    100,
                                    Math.round(((Number(plan.max_capacity) || 0) / maxCapacityAcrossPlans) * 100)
                                );
                                return (
                                    <li key={plan.id} className={styles.capacityItem}>
                                        <div className={styles.capacityTop}>
                                            <span className={styles.capacityPlan}>{plan.name}</span>
                                            <span className={`${styles.capacityValue} tabular`}>
                                                {plan.max_capacity} cupos
                                            </span>
                                        </div>
                                        <div className={styles.barTrack} aria-hidden="true">
                                            <div
                                                className={styles.barFill}
                                                style={{ '--bar-width': `${ratio}%` }}
                                            />
                                        </div>
                                        <div className={styles.capacitySub}>
                                            <span className="tabular">{formatCurrency(plan.price)}</span>
                                            <span className="tabular">{plan.duration_days} días</span>
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                </aside>
            </section>

            <section id="planes" className={styles.section} aria-labelledby="plans-heading">
                <div className={styles.sectionHeader}>
                    <h2 id="plans-heading" className={styles.sectionTitle}>
                        Planes disponibles
                    </h2>
                    <p className={styles.sectionSubtitle}>
                        Cada plan define el precio mensual, la vigencia y el límite de asistentes por turno
                    </p>
                </div>

                {error && (
                    <AlertBanner
                        tone="danger"
                        title="No pudimos cargar el catálogo"
                        message={error}
                    />
                )}

                {isLoading ? (
                    <div className={styles.loadingState}>Consultando planes vigentes...</div>
                ) : (
                    <div className={styles.plansGrid}>
                        {plans.map((plan) => (
                            <PlanCard
                                key={plan.id}
                                plan={plan}
                                isSelected={String(plan.id) === selectedPlanId}
                                onSelect={handleSelectPlan}
                            />
                        ))}
                    </div>
                )}
            </section>

            <section id="inscripcion" className={styles.section} aria-labelledby="enroll-heading">
                <div className={styles.enrollCard}>
                    <div className={styles.sectionHeader}>
                        <h2 id="enroll-heading" className={styles.sectionTitle}>
                            Inscripción inicial
                        </h2>
                        <p className={styles.sectionSubtitle}>
                            Crea tu acceso de alumno y vincula tu matrícula al plan elegido
                        </p>
                    </div>

                    <EnrollmentForm
                        plans={plans}
                        selectedPlanId={selectedPlanId}
                        onPlanChange={setSelectedPlanId}
                    />
                </div>
            </section>
        </main>
    );
}
