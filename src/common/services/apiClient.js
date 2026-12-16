// src/common/services/apiClient.js

const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:4000').replace(/\/$/, '');
const TOKEN_STORAGE_KEY = 'academia_atlas_token';

export const getStoredToken = () => {
    try {
        return window.localStorage.getItem(TOKEN_STORAGE_KEY);
    } catch {
        return null;
    }
};

export const setStoredToken = (token) => {
    try {
        if (token) {
            window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
        } else {
            window.localStorage.removeItem(TOKEN_STORAGE_KEY);
        }
    } catch {
        // Ignorar errores de almacenamiento restringido
    }
};

export class ApiError extends Error {
    constructor(message, { status = 500, data = null } = {}) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
        this.data = data;
    }
}

export const apiRequest = async (path, options = {}) => {
    const {
        method = 'GET',
        body,
        headers = {},
        token = getStoredToken(),
        signal
    } = options;

    const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;
    const requestHeaders = { ...headers };

    if (token) {
        requestHeaders.Authorization = `Bearer ${token}`;
    }

    let requestBody = body;
    if (body !== undefined && body !== null && !isFormData) {
        if (!requestHeaders['Content-Type']) {
            requestHeaders['Content-Type'] = 'application/json';
        }
        if (typeof body !== 'string') {
            requestBody = JSON.stringify(body);
        }
    }

    const url = `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;

    let response;
    try {
        response = await fetch(url, {
            method,
            headers: requestHeaders,
            body: method === 'GET' || method === 'HEAD' ? undefined : requestBody,
            signal
        });
    } catch {
        throw new ApiError('No se pudo conectar con el servidor de Academia Atlas', {
            status: 0,
            data: null
        });
    }

    let payload = null;
    const contentType = response.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
        try {
            payload = await response.json();
        } catch {
            payload = null;
        }
    }

    if (!response.ok || payload?.success === false) {
        const message =
            payload?.message ||
            `Error en la solicitud (codigo ${response.status})`;
        throw new ApiError(message, {
            status: response.status,
            data: payload?.data ?? null
        });
    }

    return payload;
};
