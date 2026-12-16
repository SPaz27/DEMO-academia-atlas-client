// src/features/auth/services/authService.js

import { apiRequest } from '../../../common/services/apiClient';

export const loginUser = async ({ email, password }) => {
    const response = await apiRequest('/api/auth/login', {
        method: 'POST',
        body: { email, password },
        token: null
    });
    return response.data;
};

export const fetchCurrentSession = async () => {
    const response = await apiRequest('/api/auth/me', {
        method: 'GET'
    });
    return response.data;
};
