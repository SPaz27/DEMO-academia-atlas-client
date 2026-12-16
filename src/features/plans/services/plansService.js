// src/features/plans/services/plansService.js

import { apiRequest } from '../../../common/services/apiClient';

export const fetchPlans = async () => {
    const response = await apiRequest('/api/plans', {
        method: 'GET'
    });
    return response.data || [];
};

export const createPlan = async ({ name, price, duration_days, max_capacity }) => {
    const response = await apiRequest('/api/plans', {
        method: 'POST',
        body: {
            name: name.trim(),
            price: Number(price),
            duration_days: Number(duration_days),
            max_capacity: Number(max_capacity)
        }
    });
    return response.data;
};

export const updatePlan = async (id, { name, price, duration_days, max_capacity }) => {
    const response = await apiRequest(`/api/plans/${id}`, {
        method: 'PUT',
        body: {
            name: name.trim(),
            price: Number(price),
            duration_days: Number(duration_days),
            max_capacity: Number(max_capacity)
        }
    });
    return response.data;
};

export const deletePlan = async (id) => {
    const response = await apiRequest(`/api/plans/${id}`, {
        method: 'DELETE'
    });
    return response;
};
