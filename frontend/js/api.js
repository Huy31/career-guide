const API_BASE_URL = 'http://localhost:3001/api';

let accessToken = localStorage.getItem('accessToken');

function setAuthToken(token) {
    accessToken = token;
    if (token) {
        localStorage.setItem('accessToken', token);
    } else {
        localStorage.removeItem('accessToken');
    }
}

function getAuthHeaders() {
    const headers = { 'Content-Type': 'application/json' };
    if (accessToken) {
        headers['Authorization'] = `Bearer ${accessToken}`;
    }
    return headers;
}

async function apiRequest(endpoint, method = 'GET', body = null) {
    const options = { method, headers: getAuthHeaders() };
    if (body) options.body = JSON.stringify(body);
    
    const response = await fetch(`${API_BASE_URL}${endpoint}`, options);
    const data = await response.json();
    
    if (!response.ok) {
        if (response.status === 401) {
            setAuthToken(null);
        }
        throw new Error(data.error || data.detail || 'Yêu cầu thất bại');
    }
    return data;
}

// Export apiRequest for use in employer.js
window.apiRequest = apiRequest;

// ========== AUTH ==========
const authAPI = {
    login: async (email, password) => {
        const data = await apiRequest('/auth/login/', 'POST', { email, password });
        if (data.access) {
            setAuthToken(data.access);
        }
        return data;
    },
    register: async (userData) => apiRequest('/auth/register/', 'POST', userData),
    logout: () => setAuthToken(null),
    getProfile: () => apiRequest('/auth/me/'),
};

// ========== JOBS ==========
const jobsAPI = {
    getJobs: async (params = {}) => {
        const jobs = JSON.parse(localStorage.getItem('jobs')) || [];
        let filtered = jobs.filter(j => j.is_active !== false);
        if (params.category && params.category !== 'all') {
            filtered = filtered.filter(j => j.category === params.category);
        }
        if (params.search) {
            const search = params.search.toLowerCase();
            filtered = filtered.filter(j => j.title.toLowerCase().includes(search) || (j.company_name && j.company_name.toLowerCase().includes(search)));
        }
        if (params.limit) {
            filtered = filtered.slice(0, parseInt(params.limit));
        }
        return {
            jobs: filtered.map(j => ({...j, _id: j.id ? j.id.toString() : ''})),
            total: filtered.length,
            page: 1,
            limit: params.limit || 20,
            pages: 1
        };
    },
    getJobDetail: async (id) => {
        const jobs = JSON.parse(localStorage.getItem('jobs')) || [];
        const job = jobs.find(j => j.id && j.id.toString() === id.toString());
        if (job) return {...job, _id: job.id.toString()};
        throw new Error("Job not found");
    },
    applyJob: async (id) => ({ success: true }),
    saveJob: async (id) => ({ success: true }),
    unsaveJob: async (id) => ({ success: true }),
};

// ========== EMPLOYER ==========
const employerAPI = {
    getStats: () => apiRequest('/employer/stats/'),
    getDashboard: () => apiRequest('/employer/stats/'),
    createJob: (data) => apiRequest('/employer/jobs/', 'POST', data),
    getJobs: () => apiRequest('/employer/jobs/'),
    getEmployerJobs: () => apiRequest('/employer/jobs/'),
    deleteJob: (id) => apiRequest(`/employer/jobs/${id}/`, 'DELETE'),
    getApplications: () => apiRequest('/employer/applications/'),
    updateApplicationStatus: (id, status) => apiRequest(`/employer/applications/${id}/`, 'PUT', { status }),
};

// ========== ADMIN ==========
const adminAPI = {
    getStats: () => apiRequest('/admin/stats/'),
    getUsers: () => apiRequest('/admin/users/'),
    getJobs: () => apiRequest('/admin/jobs/'),
    getApplications: () => apiRequest('/admin/applications/'),
    updateUserStatus: (id, is_active) => apiRequest(`/admin/users/${id}/status/`, 'PUT', { is_active }),
    updateJobStatus: (id, is_active) => apiRequest(`/admin/jobs/${id}/status/`, 'PUT', { is_active }),
};

// Helper
function showToast(message, type = 'info') {
    let toast = document.getElementById('toast');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'toast';
        toast.className = 'toast';
        document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.className = `toast ${type} show`;
    setTimeout(() => toast.classList.remove('show'), 3000);
}

window.authAPI = authAPI;
window.jobsAPI = jobsAPI;
window.employerAPI = employerAPI;
window.adminAPI = adminAPI;
window.showToast = showToast;