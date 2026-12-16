// src/features/public-enrollment/components/PlanCard/PlanCard.jsx

import { formatCurrency } from '../../../../common/utils/formatters';
import { Button } from '../../../../common/components/ui/Button/Button';
import styles from './PlanCard.module.css';

export function PlanCard({ plan, isSelected = false, onSelect }) {
    return (
        <article className={`${styles.card} ${isSelected ? styles.selected : ''}`}>
            <div className={styles.top}>
                <div className={styles.titleRow}>
                    <h3 className={styles.name}>{plan.name}</h3>
                    <span className={styles.capacityTag}>
                        <span className={styles.capacityDot} aria-hidden="true" />
                        <span className="tabular">{plan.max_capacity} cupos / turno</span>
                    </span>
                </div>

                <div className={styles.priceRow}>
                    <span className={`${styles.price} tabular`}>{formatCurrency(plan.price)}</span>
                    <span className={`${styles.duration} tabular`}>/ {plan.duration_days} días</span>
                </div>
            </div>

            <dl className={styles.specs}>
                <div className={styles.specRow}>
                    <dt>Aforo por turno</dt>
                    <dd className="tabular">{plan.max_capacity} personas</dd>
                </div>
                <div className={styles.specRow}>
                    <dt>Vigencia</dt>
                    <dd className="tabular">{plan.duration_days} días calendario</dd>
                </div>
                <div className={styles.specRow}>
                    <dt>Control de ingreso</dt>
                    <dd>Validación en recepción</dd>
                </div>
            </dl>

            <Button
                variant={isSelected ? 'primary' : 'secondary'}
                fullWidth
                onClick={() => onSelect(plan.id)}
            >
                {isSelected ? 'Plan seleccionado' : 'Elegir este plan'}
            </Button>
        </article>
    );
}
