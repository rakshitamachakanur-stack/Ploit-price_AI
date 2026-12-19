/**
 * PricePilot AI - Frontend API Service Layer
 * Communicates with Node.js backend (http://localhost:5000/api)
 */

const API_BASE_URL = (import.meta as any).env?.VITE_API_URL || 'http://localhost:5000/api';

async function fetchWithTimeout(url: string, options: RequestInit = {}, timeout = 5000) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeout);
  try {
    const response = await fetch(url, { ...options, signal: controller.signal });
    clearTimeout(id);
    return response;
  } catch (err) {
    clearTimeout(id);
    throw err;
  }
}

async function parseJsonSafe(res: Response) {
  try {
    return await res.json();
  } catch {
    return {};
  }
}

export const api = {
  async getHealth() {
    try {
      const res = await fetchWithTimeout(`${API_BASE_URL}/health`);
      if (res.ok) return await res.json();
    } catch {
      // Backend not running
    }
    return { status: 'offline', backend: 'Local Hybrid Mode' };
  },

  async getProducts() {
    try {
      const res = await fetchWithTimeout(`${API_BASE_URL}/products`);
      if (res.ok) {
        const json = await res.json();
        return json.data;
      }
    } catch (e) {
      console.warn('API getProducts fallback:', e);
    }
    return null;
  },

  async getProduct(id: number | string) {
    try {
      const res = await fetchWithTimeout(`${API_BASE_URL}/products/${encodeURIComponent(String(id))}`);
      if (res.ok) {
        const json = await res.json();
        return json.data;
      }
    } catch (e) {
      console.warn(`API getProduct(${id}) fallback:`, e);
    }
    return null;
  },

  async createProduct(payload: any) {
    try {
      const res = await fetchWithTimeout(`${API_BASE_URL}/products`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        const json = await res.json();
        return json.data;
      }
    } catch (e) {
      console.warn('API createProduct fallback:', e);
    }
    return null;
  },

  async updateProduct(id: number | string, payload: any) {
    try {
      const res = await fetchWithTimeout(`${API_BASE_URL}/products/${encodeURIComponent(String(id))}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        const json = await res.json();
        return json.data;
      }
    } catch (e) {
      console.warn('API updateProduct fallback:', e);
    }
    return null;
  },

  async deleteProduct(id: number | string) {
    try {
      const res = await fetchWithTimeout(`${API_BASE_URL}/products/${encodeURIComponent(String(id))}`, {
        method: 'DELETE'
      });
      return res.ok;
    } catch (e) {
      console.warn('API deleteProduct fallback:', e);
      return false;
    }
  },

  async getDashboard() {
    try {
      const res = await fetchWithTimeout(`${API_BASE_URL}/dashboard`);
      if (res.ok) {
        const json = await res.json();
        return json.data;
      }
    } catch (e) {
      console.warn('API getDashboard fallback:', e);
    }
    return null;
  },

  async recommendPrice(payload: any) {
    try {
      const res = await fetchWithTimeout(`${API_BASE_URL}/recommend-price`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      }, 8000);
      if (res.ok) {
        const json = await res.json();
        return json.data;
      }
    } catch (e) {
      console.warn('API recommendPrice fallback:', e);
    }
    return null;
  },

  async simulatePrice(payload: any) {
    try {
      const res = await fetchWithTimeout(`${API_BASE_URL}/simulate-price`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      }, 8000);
      if (res.ok) {
        const json = await res.json();
        return json.data;
      }
    } catch (e) {
      console.warn('API simulatePrice fallback:', e);
    }
    return null;
  },

  async whatIfSimulator(baseScenario: any, testScenario: any) {
    try {
      const res = await fetchWithTimeout(`${API_BASE_URL}/what-if`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ base_scenario: baseScenario, test_scenario: testScenario })
      }, 8000);
      if (res.ok) {
        const json = await res.json();
        return json.data;
      }
    } catch (e) {
      console.warn('API whatIfSimulator fallback:', e);
    }
    return null;
  },

  async getModelMetrics() {
    try {
      const res = await fetchWithTimeout(`${API_BASE_URL}/model/metrics`);
      if (res.ok) {
        const json = await res.json();
        return json.data;
      }
    } catch (e) {
      console.warn('API getModelMetrics fallback:', e);
    }
    return null;
  },

  async retrainModel() {
    try {
      const res = await fetchWithTimeout(`${API_BASE_URL}/model/retrain`, {
        method: 'POST'
      }, 8000);
      const json = await parseJsonSafe(res);
      if (!res.ok) {
        return {
          success: false,
          status: 'failed',
          message: json?.data?.message || json?.error || `Failed to start retraining (HTTP ${res.status})`
        };
      }
      return { success: true, ...(json?.data || json) };
    } catch {
      return {
        success: false,
        status: 'offline',
        message: 'Backend or ML service is unreachable. Start both services to retrain the model.'
      };
    }
  },

  async getRetrainStatus() {
    try {
      const res = await fetchWithTimeout(`${API_BASE_URL}/model/retrain/status`);
      if (res.ok) {
        const json = await res.json();
        return json.data || json;
      }
    } catch {
      // Ignore polling hiccups
    }
    return null;
  },

  async login(email: string, password: string) {
    let res: Response;
    try {
      res = await fetchWithTimeout(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
    } catch {
      throw new Error('Cannot connect to backend server (http://localhost:5000). Please make sure the backend is running.');
    }

    const json = await parseJsonSafe(res);
    if (!res.ok || !json.success || !json.user?.token) {
      throw new Error(json.error || 'Invalid email or password.');
    }
    return json.user;
  },

  async register(data: { name: string; storeName: string; email: string; password: string; city?: string }) {
    let res: Response;
    try {
      res = await fetchWithTimeout(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
    } catch {
      throw new Error('Cannot connect to backend server (http://localhost:5000). Please make sure the backend is running.');
    }

    const json = await parseJsonSafe(res);
    if (!res.ok || !json.success || !json.user?.token) {
      throw new Error(json.error || 'Registration failed. Please check your details.');
    }
    return json.user;
  },

  async getCurrentUser(token: string) {
    try {
      const res = await fetchWithTimeout(`${API_BASE_URL}/auth/me`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.status === 401 || res.status === 403) {
        return { valid: false, user: null };
      }
      if (res.ok) {
        const json = await res.json();
        return { valid: true, user: json.user ? { ...json.user, token } : null };
      }
    } catch {
      // Backend temporarily unreachable — keep session only if we already have a token
      return { valid: true, user: null, offline: true };
    }
    return { valid: false, user: null };
  }
};

export default api;
