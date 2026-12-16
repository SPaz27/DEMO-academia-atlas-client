// src/common/components/ui/Button/Button.jsx

import styles from './Button.module.css';

export function Button({
    children,
    variant = 'primary',
    size = 'md',
    type = 'button',
    fullWidth = false,
    className = '',
    ...props
}) {
    const classes = [
        styles.button,
        styles[variant] || styles.primary,
        styles[size] || styles.md,
        fullWidth ? styles.fullWidth : '',
        className
    ]
        .filter(Boolean)
        .join(' ');

    return (
        <button type={type} className={classes} {...props}>
            {children}
        </button>
    );
}
