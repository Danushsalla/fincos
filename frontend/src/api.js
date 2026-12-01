const API_BASE = '/api';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  fetchDashboard: () => request('/dashboard'),
  updateIncome: (monthly_income) =>
    request('/income', {
      method: 'PUT',
      body: JSON.stringify({ monthly_income }),
    }),
  addTransaction: (tx) =>
    request('/transactions', {
      method: 'POST',
      body: JSON.stringify(tx),
    }),
  updateTransaction: (id, tx) =>
    request(`/transactions/${id}`, {
      method: 'PUT',
      body: JSON.stringify(tx),
    }),
  deleteTransaction: (id) =>
    request(`/transactions/${id}`, {
      method: 'DELETE',
    }),
  uploadCsv: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return request('/transactions/upload-csv', {
      method: 'POST',
      body: formData,
    });
  },
  loadDemo: () => request('/demo/load', { method: 'POST' }),
  resetDemo: () => request('/demo/reset', { method: 'POST' }),
  sendChat: (message, history = []) =>
    request('/chat', {
      method: 'POST',
      body: JSON.stringify({ message, history }),
    }),
  streamChat: async (message, history = [], { onMeta, onDelta, onDone } = {}) => {
    const res = await fetch(`${API_BASE}/chat/stream`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, history }),
    });
    if (!res.ok || !res.body) {
      throw new Error(`Stream request failed (${res.status})`);
    }
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const parts = buffer.split('\n\n');
      buffer = parts.pop() || '';
      for (const part of parts) {
        const line = part.trim();
        if (!line.startsWith('data:')) continue;
        try {
          const evt = JSON.parse(line.slice(5).trim());
          if (evt.type === 'meta') onMeta?.(evt);
          else if (evt.type === 'delta') onDelta?.(evt.text);
          else if (evt.type === 'done') onDone?.();
        } catch {
          // ignore malformed chunk
        }
      }
    }
  },
  getAiPulse: (tone = 'pep') =>
    request('/ai/pulse', {
      method: 'POST',
      body: JSON.stringify({ tone }),
    }),
  simulateWhatIf: (reductions) =>
    request('/simulate', {
      method: 'POST',
      body: JSON.stringify({ reductions }),
    }),
  sampleCsvUrl: `${API_BASE}/transactions/sample-csv`,
};

