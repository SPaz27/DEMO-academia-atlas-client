// src/features/dashboard/services/reportsService.js

import { apiRequest } from '../../../common/services/apiClient';

export const fetchSummaryReport = async ({ date = '' } = {}) => {
    const params = new URLSearchParams();
    if (date) {
        params.set('date', date);
    }
    const query = params.toString() ? `?${params.toString()}` : '';
    const response = await apiRequest(`/api/reports/summary${query}`, {
        method: 'GET'
    });
    return response.data;
};
