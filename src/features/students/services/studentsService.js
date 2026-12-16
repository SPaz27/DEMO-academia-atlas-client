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

export const createStudent = async ({
    full_name,
    email,
    password,
    id_plan,
    status = 'active',
    due_date = ''
}) => {
    const payload = {
        full_name: full_name.trim(),
        email: email.trim(),
        password,
        id_plan: Number(id_plan),
        status
    };
    if (due_date) {
        payload.due_date = due_date;
    }
    const response = await apiRequest('/api/students', {
        method: 'POST',
        body: payload
    });
    return response.data;
};

export const updateStudent = async (id, { id_plan, status, due_date }) => {
    const payload = {};
    if (id_plan !== undefined && id_plan !== '') {
        payload.id_plan = Number(id_plan);
    }
    if (status !== undefined && status !== '') {
        payload.status = status;
    }
    if (due_date !== undefined && due_date !== '') {
        payload.due_date = due_date;
    }
    const response = await apiRequest(`/api/students/${id}`, {
        method: 'PUT',
        body: payload
    });
    return response.data;
};

export const deleteStudent = async (id) => {
    const response = await apiRequest(`/api/students/${id}`, {
        method: 'DELETE'
    });
    return response;
};
