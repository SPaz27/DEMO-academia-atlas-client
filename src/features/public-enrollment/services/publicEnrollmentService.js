// src/features/public-enrollment/services/publicEnrollmentService.js

import { apiRequest } from '../../../common/services/apiClient';

export const fetchPublicPlans = async () => {
    const response = await apiRequest('/api/plans', {
        method: 'GET',
        token: null
    });
    return response.data || [];
};

export const registerPublicStudent = async ({ full_name, email, password, id_plan }) => {
    const response = await apiRequest('/api/auth/register', {
        method: 'POST',
        token: null,
        body: {
            full_name,
            email,
            password,
            id_plan: Number(id_plan)
        }
    });
    return response.data;
};
