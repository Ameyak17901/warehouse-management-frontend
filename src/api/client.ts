import type {
  AuditorDashboardResponse,
  LoadPalletPayload,
  ShuttleStatus,
  User,
  UserRole,
  WarehouseMapResponse,
  WarehouseSummary,
} from '../types';

const TOKEN_STORAGE_KEY = 'wms_auth_token';

const RAW_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  import.meta.env.REACT_APP_API_BASE_URL ||
  (typeof __APP_API_BASE_URL__ !== 'undefined' ? __APP_API_BASE_URL__ : 'http://127.0.0.1:8000');

export const API_BASE_URL = RAW_BASE_URL.replace(/\/+$/, '');

if (import.meta.env.PROD && API_BASE_URL.includes('127.0.0.1')) {
  console.warn(
    '[WMS] API_BASE_URL is pointing to 127.0.0.1 in a production build. Set VITE_API_BASE_URL in your deployment environment and rebuild.'
  );
}

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setStoredToken(token: string | null): void {
  if (token) {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers = new Headers(options.headers);
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Token ${token}`);
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  if (response.status === 204) {
    return undefined as T;
  }

  const text = await response.text();
  let data: Record<string, unknown> = {};
  if (text) {
    try {
      data = JSON.parse(text) as Record<string, unknown>;
    } catch {
      data = { detail: text };
    }
  }

  if (!response.ok) {
    const firstFieldError = Object.values(data).find(
      (val) => Array.isArray(val) && typeof val[0] === 'string'
    ) as string[] | undefined;

    const message =
      (typeof data.detail === 'string' && data.detail) ||
      (firstFieldError ? firstFieldError[0] : `Request failed (${response.status})`);
    throw new ApiError(message, response.status);
  }

  return data as T;
}

export const api = {
  login(username: string, password: string) {
    return request<{ token: string; user: User }>('/api/auth/login/', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
  },
  logout() {
    return request<{ detail: string }>('/api/auth/logout/', { method: 'POST' });
  },
  me() {
    return request<User>('/api/auth/me/');
  },
  getWarehouseMap() {
    return request<WarehouseMapResponse>('/api/warehouse/map/');
  },
  loadPallet(payload: LoadPalletPayload) {
    return request<{ detail: string; summary: WarehouseSummary }>('/api/warehouse/load/', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  unloadPallet(locationCode: string) {
    return request<{ detail: string; summary: WarehouseSummary }>('/api/warehouse/unload/', {
      method: 'POST',
      body: JSON.stringify({ location_code: locationCode }),
    });
  },
  getShuttleStatus() {
    return request<ShuttleStatus>('/api/shuttle/');
  },
  getAuditorDashboard(statusFilter?: string) {
    const query = statusFilter ? `?status=${encodeURIComponent(statusFilter)}` : '';
    return request<AuditorDashboardResponse>(`/api/auditor/dashboard/${query}`);
  },
  listUsers() {
    return request<User[]>('/api/admin/users/');
  },
  createUser(payload: { username: string; password: string; role: UserRole }) {
    return request<User>('/api/admin/users/', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  updateUser(
    id: number,
    payload: { role?: UserRole; is_active?: boolean; password?: string }
  ) {
    return request<User>(`/api/admin/users/${id}/`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },
  deleteUser(id: number) {
    return request<void>(`/api/admin/users/${id}/`, { method: 'DELETE' });
  },
};
