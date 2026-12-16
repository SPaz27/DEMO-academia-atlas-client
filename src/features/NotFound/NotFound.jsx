// src/features/NotFound/NotFound.jsx

import { Link } from 'react-router-dom';
import styles from './NotFound.module.css';

export function NotFound() {
    return (
        <main className={styles.page}>
            <section className={styles.card} aria-labelledby="not-found-heading">
                <span className={`${styles.code} tabular`}>404</span>
                <h1 id="not-found-heading" className={styles.title}>
                    Página no encontrada
                </h1>
                <p className={styles.message}>
                    La dirección que buscas no existe o fue movida dentro de Academia Atlas.
                </p>
                <Link to="/" className={styles.homeLink}>
                    Volver al inicio
                </Link>
            </section>
        </main>
    );
}
