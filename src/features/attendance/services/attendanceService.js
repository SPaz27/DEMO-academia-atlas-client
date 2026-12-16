// src/features/attendance/services/attendanceService.js

import { apiRequest } from '../../../common/services/apiClient';

export const fetchAttendances = async ({ session_slot = '', id_student = '', date = '' } = {}) => {
    const params = new URLSearchParams();
    if (session_slot) {
        params.set('session_slot', session_slot);
    }
    if (id_student) {
        params.set('id_student', String(id_student));
    }
    if (date) {
        params.set('date', date);
    }
    const query = params.toString() ? `?${params.toString()}` : '';
    const response = await apiRequest(`/api/attendances${query}`, {
        method: 'GET'
    });
    return response.data || [];
};

export const fetchCapacityStatus = async ({ session_slot = '', date = '' } = {}) => {
    const params = new URLSearchParams();
    if (session_slot) {
        params.set('session_slot', session_slot);
    }
    if (date) {
        params.set('date', date);
    }
    const query = params.toString() ? `?${params.toString()}` : '';
    const response = await apiRequest(`/api/attendances/capacity${query}`, {
        method: 'GET'
    });
    return response.data || [];
};

export const registerCheckIn = async ({ id_student, session_slot }) => {
    const response = await apiRequest('/api/attendances/check-in', {
        method: 'POST',
        body: {
            id_student: Number(id_student),
            session_slot
        }
    });
    return response;
};
