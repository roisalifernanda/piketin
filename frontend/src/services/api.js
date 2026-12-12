const API_BASE = import.meta.env.VITE_API_URL || '/api';

async function request(path, options = {}) {
  const { body, headers = {}, ...rest } = options;

  const response = await fetch(`${API_BASE}${path}`, {
    credentials: 'include',
    cache: 'no-store',
    headers: {
      Accept: 'application/json',
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...headers,
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    ...rest,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const firstError = data?.errors ? Object.values(data.errors).flat()[0] : null;
    const error = new Error(firstError || data?.message || 'Terjadi kesalahan pada server.');
    error.status = response.status;
    throw error;
  }

  return data;
}

export const api = {
  // Public
  getPublicSchedules: () => request('/public/schedules'),
  getPublicHistory: ({ month = '', year = '', page = 1 } = {}) => {
    const params = new URLSearchParams();
    if (month) params.set('month', month);
    if (year) params.set('year', year);
    params.set('page', String(page));
    return request(`/public/history?${params.toString()}`);
  },
  getPublicAnnouncements: () => request('/public/announcements'),
  getPublicAbout: () => request('/public/about'),
  getSchedulePdfUrl: () => `${API_BASE}/public/schedules/pdf`,

  // Auth
  login: (payload) => request('/admin/login', { method: 'POST', body: payload }),
  logout: () => request('/admin/logout', { method: 'POST' }),
  getMe: () => request('/admin/me'),
  changePassword: (payload) => request('/admin/password', { method: 'PUT', body: payload }),

  // Admin Schedules (Kelompok)
  getAdminSchedules: ({ day = '', page = 1 } = {}) => {
    const params = new URLSearchParams();
    if (day && day !== 'Semua') params.set('day', day);
    params.set('page', String(page));
    return request(`/admin/schedules?${params.toString()}`);
  },
  getScheduleFormMeta: (day = '') =>
    request(`/admin/schedules/form-meta${day ? `?day=${encodeURIComponent(day)}` : ''}`),
  saveScheduleGroup: (payload) => request('/admin/schedules/group', { method: 'POST', body: payload }),
  deleteScheduleMember: (memberId) => request(`/admin/schedules/members/${memberId}`, { method: 'DELETE' }),

  // Admin Students
  getStudents: (search = '') => request(`/admin/students${search ? `?search=${encodeURIComponent(search)}` : ''}`),
  createStudent: (payload) => request('/admin/students', { method: 'POST', body: payload }),
  bulkCreateStudents: (rawText) => request('/admin/students/bulk', { method: 'POST', body: { raw_text: rawText } }),
  updateStudent: (id, payload) => request(`/admin/students/${id}`, { method: 'PUT', body: payload }),
  deleteStudent: (id) => request(`/admin/students/${id}`, { method: 'DELETE' }),

  // Admin Duty Logs
  getAdminHistory: ({ date = '', month = '', year = '', search = '', page = 1 } = {}) => {
    const params = new URLSearchParams();
    if (date) params.set('date', date);
    if (month) params.set('month', month);
    if (year) params.set('year', year);
    if (search) params.set('search', search);
    params.set('page', String(page));
    return request(`/admin/duty-logs?${params.toString()}`);
  },
  getAdminReminders: () => request('/admin/duty-logs/reminders'),
  updateDutyLog: (id, payload) => request(`/admin/duty-logs/${id}`, { method: 'PUT', body: payload }),

  // Admin Announcements
  getAdminAnnouncements: () => request('/admin/announcements'),
  createAnnouncement: (payload) => request('/admin/announcements', { method: 'POST', body: payload }),
  updateAnnouncement: (id, payload) => request(`/admin/announcements/${id}`, { method: 'PUT', body: payload }),
  deleteAnnouncement: (id) => request(`/admin/announcements/${id}`, { method: 'DELETE' }),

  // Admin Settings & About
  getSettings: () => request('/admin/settings'),
  updateProfile: (payload) => request('/admin/settings/profile', { method: 'PUT', body: payload }),
  updateClassSetting: (payload) => request('/admin/settings/class', { method: 'PUT', body: payload }),
  updateOrganization: (members) => request('/admin/settings/organization', { method: 'PUT', body: { members } }),
  createAboutItem: (payload) => request('/admin/about-items', { method: 'POST', body: payload }),
  updateAboutItem: (id, payload) => request(`/admin/about-items/${id}`, { method: 'PUT', body: payload }),
  deleteAboutItem: (id) => request(`/admin/about-items/${id}`, { method: 'DELETE' }),
};
