// src/common/components/layout/Navbar/Navbar.jsx

import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../hooks/useAuth';
import { ROLE_LABELS } from '../../../utils/formatters';
import { Button } from '../../ui/Button/Button';
import styles from './Navbar.module.css';

export function Navbar() {
    const { user, isAuthenticated, logout } = useAuth();
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const navigate = useNavigate();

    const toggleMenu = () => setIsMenuOpen((prev) => !prev);
    const closeMenu = () => setIsMenuOpen(false);

    const handleLogout = () => {
        logout();
        closeMenu();
        navigate('/iniciar-sesion', { replace: true });
    };

    const getNavLinkClass = ({ isActive }) =>
        `${styles.navLink} ${isActive ? styles.active : ''}`;

    const role = user?.role;

    return (
        <header className={styles.header}>
            <div className={styles.inner}>
                <Link to="/" className={styles.brand} onClick={closeMenu}>
                    <span className={styles.brandMark} aria-hidden="true">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M4 18L12 5l8 13" />
                            <path d="M8.5 13h7" />
                        </svg>
                    </span>
                    <span className={styles.brandName}>Academia Atlas</span>
                </Link>

                <button
                    type="button"
                    className={styles.menuToggle}
                    onClick={toggleMenu}
                    aria-expanded={isMenuOpen}
                    aria-label={isMenuOpen ? 'Cerrar menú de navegación' : 'Abrir menú de navegación'}
                >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
                        {isMenuOpen ? (
                            <>
                                <path d="M6 6l12 12" />
                                <path d="M18 6L6 18" />
                            </>
                        ) : (
                            <>
                                <path d="M4 7h16" />
                                <path d="M4 12h16" />
                                <path d="M4 17h16" />
                            </>
                        )}
                    </svg>
                </button>

                <nav
                    aria-label="Navegación principal"
                    className={`${styles.nav} ${isMenuOpen ? styles.open : ''}`}
                >
                    <ul className={styles.navList}>
                        <li>
                            <NavLink to="/" end className={getNavLinkClass} onClick={closeMenu}>
                                Planes
                            </NavLink>
                        </li>

                        {role === 'alumno' && (
                            <li>
                                <NavLink to="/mi-cuenta" className={getNavLinkClass} onClick={closeMenu}>
                                    Mi cuenta
                                </NavLink>
                            </li>
                        )}

                        {(role === 'recepcion' || role === 'admin') && (
                            <>
                                <li>
                                    <NavLink to="/recepcion/asistencias" className={getNavLinkClass} onClick={closeMenu}>
                                        Asistencias
                                    </NavLink>
                                </li>
                                <li>
                                    <NavLink to="/recepcion/pagos" className={getNavLinkClass} onClick={closeMenu}>
                                        Pagos
                                    </NavLink>
                                </li>
                            </>
                        )}

                        {role === 'admin' && (
                            <>
                                <li>
                                    <NavLink to="/panel" end className={getNavLinkClass} onClick={closeMenu}>
                                        Panel
                                    </NavLink>
                                </li>
                                <li>
                                    <NavLink to="/panel/planes" className={getNavLinkClass} onClick={closeMenu}>
                                        Planes admin
                                    </NavLink>
                                </li>
                                <li>
                                    <NavLink to="/panel/alumnos" className={getNavLinkClass} onClick={closeMenu}>
                                        Alumnos
                                    </NavLink>
                                </li>
                            </>
                        )}
                    </ul>

                    <div className={styles.actions}>
                        {isAuthenticated ? (
                            <>
                                <div className={styles.userMeta}>
                                    <span className={styles.userName}>{user.full_name}</span>
                                    <span className={styles.userRole}>{ROLE_LABELS[user.role] || user.role}</span>
                                </div>
                                <Button variant="secondary" size="sm" onClick={handleLogout}>
                                    Salir
                                </Button>
                            </>
                        ) : (
                            <>
                                <Link to="/iniciar-sesion" className={styles.loginLink} onClick={closeMenu}>
                                    Iniciar sesión
                                </Link>
                                <Link to="/#inscripcion" className={styles.enrollCta} onClick={closeMenu}>
                                    Inscribirme
                                </Link>
                            </>
                        )}
                    </div>
                </nav>
            </div>
        </header>
    );
}
