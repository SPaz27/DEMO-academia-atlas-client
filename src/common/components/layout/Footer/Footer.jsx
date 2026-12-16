// src/common/components/layout/Footer/Footer.jsx

import { Link } from 'react-router-dom';
import styles from './Footer.module.css';

export function Footer() {
    return (
        <footer className={styles.footer}>
            <div className={styles.inner}>
                <div className={styles.meta}>
                    <span className={styles.brand}>Academia Atlas</span>
                    <span className={styles.note}>Control de planes, aforo por turno y seguimiento de membresías</span>
                </div>
                <div className={styles.links}>
                    <Link to="/" className={styles.link}>Planes</Link>
                    <Link to="/iniciar-sesion" className={styles.link}>Acceso</Link>
                </div>
            </div>
        </footer>
    );
}
