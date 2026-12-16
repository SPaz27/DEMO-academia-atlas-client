// src/features/students/services/studentsService.js

import { apiRequest } from '../../../common/services/apiClient';

export const fetchMyStudentProfile = async () => {
    const response = await apiRequest('/api/students/me', {
        method: 'GET'
    });
    return response.data;
};

export const fetchStudents = async ({ status = '' } = {}) => {
    const params = new URLSearchParams();
    if (status) {
        params.set('status', status);
    }
    const query = params.toString() ? `?${params.toString()}` : '';
    const response = await apiRequest(`/api/students${query}`, {
        method: 'GET'
    });
    return response.data || [];
};
