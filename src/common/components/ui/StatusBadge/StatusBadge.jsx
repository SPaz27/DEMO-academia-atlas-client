// src/common/components/ui/StatusBadge/StatusBadge.jsx

import styles from './StatusBadge.module.css';

export function StatusBadge({ label, tone = 'neutral', showDot = true }) {
    return (
        <span className={`${styles.badge} ${styles[tone] || styles.neutral}`}>
            {showDot && <span className={styles.dot} aria-hidden="true" />}
            <span>{label}</span>
        </span>
    );
}
