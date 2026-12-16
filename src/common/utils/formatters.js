// src/common/utils/formatters.js

export const SESSION_SLOTS = [
    '07:00-08:00',
    '08:00-09:00',
    '09:00-10:00',
    '17:00-18:00',
    '18:00-19:00',
    '19:00-20:00'
];

export const ROLE_LABELS = {
    admin: 'Administración',
    recepcion: 'Recepción',
    alumno: 'Alumno'
};

export const ROLE_HOME_PATHS = {
    admin: '/panel',
    recepcion: '/recepcion/asistencias',
    alumno: '/mi-cuenta'
};

export const STUDENT_STATUS_META = {
    active: { label: 'Activo', tone: 'success' },
    delinquent: { label: 'Moroso', tone: 'danger' },
    inactive: { label: 'Inactivo', tone: 'neutral' }
};

export const PAYMENT_STATUS_META = {
    paid: { label: 'Pagado', tone: 'success' },
    pending: { label: 'Pendiente', tone: 'warning' },
    rejected: { label: 'Rechazado', tone: 'danger' }
};

export const formatCurrency = (value) => {
    const amount = Number(value);
    if (!Number.isFinite(amount)) {
        return 'S/ 0.00';
    }
    return `S/ ${amount.toLocaleString('es-PE', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    })}`;
};

export const formatDate = (dateValue) => {
    if (!dateValue) {
        return '—';
    }
    const raw = String(dateValue);
    const parsed = raw.length === 10 ? new Date(`${raw}T00:00:00`) : new Date(raw);
    if (Number.isNaN(parsed.getTime())) {
        return raw;
    }
    return parsed.toLocaleDateString('es-PE', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
    });
};

export const formatDateTime = (dateValue) => {
    if (!dateValue) {
        return '—';
    }
    const parsed = new Date(dateValue);
    if (Number.isNaN(parsed.getTime())) {
        return String(dateValue);
    }
    return parsed.toLocaleString('es-PE', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit'
    });
};

export const getTodayIsoDate = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

export const buildWhatsAppReminderUrl = ({ studentName, planName, amount, dueDate }) => {
    const rawPhone = (import.meta.env.VITE_WHATSAPP_NUMBER || '').replace(/[^\d]/g, '');
    const message = [
        `Hola ${studentName || 'alumno'}, te escribimos de Academia Atlas.`,
        planName ? `Plan: ${planName}.` : null,
        amount ? `Monto pendiente: ${formatCurrency(amount)}.` : null,
        dueDate ? `Fecha de vencimiento: ${formatDate(dueDate)}.` : null,
        'Por favor regulariza tu pago para mantener activo tu ingreso a los turnos.'
    ]
        .filter(Boolean)
        .join(' ');

    const base = rawPhone ? `https://wa.me/${rawPhone}` : 'https://wa.me/';
    return `${base}?text=${encodeURIComponent(message)}`;
};
