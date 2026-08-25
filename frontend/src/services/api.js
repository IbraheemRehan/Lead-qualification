/**
 * Unified Lead Qualification API Client
 * Purely interacts with AI Lead Qualification and Pipeline endpoints.
 */

const API_BASE = '/api';

async function request(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;
  const defaultHeaders = {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  };

  const config = {
    ...options,
    headers: {
      ...defaultHeaders,
      ...options.headers
    }
  };

  if (config.body && typeof config.body === 'object') {
    try {
      config.body = JSON.stringify(config.body);
    } catch (err) {
      const clean = {};
      for (const [k, v] of Object.entries(config.body)) {
        if (typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean' || v === null) {
          clean[k] = v;
        }
      }
      config.body = JSON.stringify(clean);
    }
  }

  try {
    const res = await fetch(url, config);
    const data = await res.json();

    if (!res.ok) {
      const errorMsg = data?.error?.message || `HTTP Error ${res.status}`;
      const error = new Error(errorMsg);
      error.status = res.status;
      error.data = data;
      throw error;
    }

    return data;
  } catch (error) {
    if (!error.status) {
      error.message = 'Unable to reach the Lead Qualification backend server (port 5060). Is it running?';
    }
    throw error;
  }
}

export const api = {
  // Leads & Pipeline
  getLeads: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/leads${query ? `?${query}` : ''}`);
  },
  getLeadById: (id) => request(`/leads/${id}`),
  qualifyLead: (payload) => request('/leads/qualify', {
    method: 'POST',
    body: payload
  }),
  analyzeMessage: (payload) => request('/leads/analyze-message', {
    method: 'POST',
    body: payload
  }),
  updateLeadStage: (id, stage, reasoning = '') => request(`/leads/${id}/stage`, {
    method: 'PATCH',
    body: { stage, reasoning }
  }),
  deleteLead: (id) => request(`/leads/${id}`, { method: 'DELETE' }),
  clearLeads: () => request('/leads/clear', { method: 'POST' }),
  dispatchToN8n: (payload) => request('/leads/dispatch-to-n8n', {
    method: 'POST',
    body: payload
  }),

  // Stages & Dashboard Analytics
  getStages: () => request('/stages'),
  getDashboardAnalytics: () => request('/analytics/dashboard'),
  getAuditLogs: (limit = 40) => request(`/audit/events?limit=${limit}`)
};
