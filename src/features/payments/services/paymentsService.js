// src/features/payments/services/paymentsService.js

import { apiRequest } from '../../../common/services/apiClient';

export const ALLOWED_RECEIPT_MIME_TYPES = [
    'image/jpeg',
    'image/png',
    'image/webp',
    'application/pdf'
];

export const MAX_RECEIPT_SIZE_BYTES = 5 * 1024 * 1024;

export const fetchPayments = async ({ status = '', id_student = '' } = {}) => {
    const params = new URLSearchParams();
    if (status) {
        params.set('status', status);
    }
    if (id_student) {
        params.set('id_student', String(id_student));
    }
    const query = params.toString() ? `?${params.toString()}` : '';
    const response = await apiRequest(`/api/payments${query}`, {
        method: 'GET'
    });
    return response.data || [];
};

export const createPayment = async ({ id_student, amount, status = 'pending', receiptFile = null }) => {
    if (receiptFile) {
        const formData = new FormData();
        formData.append('id_student', String(id_student));
        formData.append('amount', String(amount));
        formData.append('status', status);
        formData.append('receipt', receiptFile);

        const response = await apiRequest('/api/payments', {
            method: 'POST',
            body: formData
        });
        return response.data;
    }

    const response = await apiRequest('/api/payments', {
        method: 'POST',
        body: {
            id_student: Number(id_student),
            amount: Number(amount),
            status
        }
    });
    return response.data;
};

export const updatePaymentStatus = async (id, status) => {
    const response = await apiRequest(`/api/payments/${id}/status`, {
        method: 'PATCH',
        body: { status }
    });
    return response.data;
};
