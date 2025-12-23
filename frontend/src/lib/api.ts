/**
 * API Client for Skaylix Backend
 */
import axios from 'axios';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

const api = axios.create({
    baseURL: `${API_BASE}/api/v1`,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
    if (typeof window !== 'undefined') {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
    }
    return config;
});

// Handle auth errors
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            if (typeof window !== 'undefined') {
                localStorage.removeItem('token');
                window.location.href = '/login';
            }
        }
        return Promise.reject(error);
    }
);

// ============== Auth ==============
export const authApi = {
    register: (data: {
        organization_name: string;
        organization_slug: string;
        admin_email: string;
        admin_password: string;
        admin_name: string;
    }) => api.post('/auth/register', data),

    login: (email: string, password: string) => {
        const formData = new URLSearchParams();
        formData.append('username', email);
        formData.append('password', password);
        return api.post('/auth/login', formData, {
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        });
    },

    getMe: () => api.get('/auth/me'),

    forgotPassword: (email: string) =>
        api.post('/auth/forgot-password', { email }),

    resetPassword: (token: string, newPassword: string) =>
        api.post('/auth/reset-password', { token, new_password: newPassword }),
};

// ============== Jobs ==============
export const jobsApi = {
    list: (status?: string) =>
        api.get('/jobs', { params: status ? { status } : {} }),

    get: (id: string) => api.get(`/jobs/${id}`),

    create: (data: {
        title: string;
        description: string;
        skills?: { name: string; weight: number; required: boolean }[];
        status?: string;
    }) => api.post('/jobs', data),

    update: (id: string, data: any) => api.patch(`/jobs/${id}`, data),

    delete: (id: string) => api.delete(`/jobs/${id}`),

    voiceCreate: (transcript: string) =>
        api.post('/jobs/voice-create', { voice_transcript: transcript }),

    getCategories: (id: string) => api.get(`/jobs/${id}/categories`),
};

// ============== Applications ==============
export const applicationsApi = {
    listByJob: (jobId: string, status?: string, category?: string) =>
        api.get(`/applications/job/${jobId}`, {
            params: { status, category }
        }),

    get: (id: string) => api.get(`/applications/${id}`),

    updateStatus: (id: string, status: string) =>
        api.patch(`/applications/${id}/status`, { status }),

    getExplanation: (id: string) => api.get(`/applications/${id}/explanation`),
};

// ============== Organization ==============
export const orgApi = {
    get: () => api.get('/org'),

    updateSettings: (settings: any) => api.patch('/org/settings', { settings }),

    listUsers: () => api.get('/org/users'),

    removeUser: (userId: string) => api.delete(`/org/users/${userId}`),
};

// ============== AI / Dashboard ==============
export const aiApi = {
    getDashboard: () => api.get('/ai/dashboard'),

    talentSearch: (query: string, limit?: number) =>
        api.post('/ai/talent-search', { query, limit }),

    getSkillHeatmap: () => api.get('/ai/skill-heatmap'),
};

// ============== Public ==============
export const publicApi = {
    getJob: (slug: string) =>
        axios.get(`${API_BASE}/api/v1/public/jobs/${slug}`),

    apply: (slug: string, data: {
        name: string;
        email: string;
        phone?: string;
        github_username?: string;
    }) => axios.post(`${API_BASE}/api/v1/public/apply/${slug}`, data),
};

export default api;
