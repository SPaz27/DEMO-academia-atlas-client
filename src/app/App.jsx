// src/app/App.jsx

import { Route, Routes } from 'react-router-dom';
import { Navbar } from '../common/components/layout/Navbar/Navbar';
import { Footer } from '../common/components/layout/Footer/Footer';
import { PublicEnrollmentPage } from '../features/public-enrollment/pages/PublicEnrollmentPage/PublicEnrollmentPage';
import { LoginPage } from '../features/auth/pages/LoginPage/LoginPage';
import { StudentPortalPage } from '../features/students/pages/StudentPortalPage/StudentPortalPage';
import { ReceptionAttendancePage } from '../features/attendance/pages/ReceptionAttendancePage/ReceptionAttendancePage';
import { ReceptionPaymentsPage } from '../features/payments/pages/ReceptionPaymentsPage/ReceptionPaymentsPage';
import { AdminDashboardPlaceholderPage } from '../features/dashboard/pages/AdminDashboardPlaceholderPage/AdminDashboardPlaceholderPage';
import { NotFound } from '../features/NotFound/NotFound';
import { AuthProvider } from './AuthContext';
import { ProtectedRoute } from './ProtectedRoute';

export default function App() {
    return (
        <AuthProvider>
            <Navbar />
            <Routes>
                <Route path="/" element={<PublicEnrollmentPage />} />
                <Route path="/iniciar-sesion" element={<LoginPage />} />

                <Route
                    path="/mi-cuenta"
                    element={(
                        <ProtectedRoute allowedRoles={['alumno']}>
                            <StudentPortalPage />
                        </ProtectedRoute>
                    )}
                />

                <Route
                    path="/recepcion/asistencias"
                    element={(
                        <ProtectedRoute allowedRoles={['recepcion', 'admin']}>
                            <ReceptionAttendancePage />
                        </ProtectedRoute>
                    )}
                />

                <Route
                    path="/recepcion/pagos"
                    element={(
                        <ProtectedRoute allowedRoles={['recepcion', 'admin']}>
                            <ReceptionPaymentsPage />
                        </ProtectedRoute>
                    )}
                />

                <Route
                    path="/panel"
                    element={(
                        <ProtectedRoute allowedRoles={['admin']}>
                            <AdminDashboardPlaceholderPage />
                        </ProtectedRoute>
                    )}
                />

                <Route path="*" element={<NotFound />} />
            </Routes>
            <Footer />
        </AuthProvider>
    );
}
