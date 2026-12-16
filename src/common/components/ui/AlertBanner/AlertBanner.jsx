// src/common/components/ui/AlertBanner/AlertBanner.jsx

import styles from './AlertBanner.module.css';

export function AlertBanner({
    tone = 'neutral',
    title = '',
    message,
    code = '',
    action = null
}) {
    if (!message && !title) {
        return null;
    }

    const role = tone === 'danger' || tone === 'warning' ? 'alert' : 'status';

    return (
        <div
            role={role}
            className={`${styles.banner} ${styles[tone] || styles.neutral}`}
        >
            <span className={styles.indicator} aria-hidden="true" />
            <div className={styles.body}>
                {(title || code) && (
                    <div className={styles.header}>
                        {title && <p className={styles.title}>{title}</p>}
                        {code && <span className={`${styles.code} tabular`}>{code}</span>}
                    </div>
                )}
                {message && <p className={styles.message}>{message}</p>}
            </div>
            {action && <div className={styles.action}>{action}</div>}
        </div>
    );
}
