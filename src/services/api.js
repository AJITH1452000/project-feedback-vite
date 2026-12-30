/**
 * API client — connects to the backend configured by VITE_API_URL (default /api/v1).
 * In development Vite proxies /api and /socket.io to API_PROXY_TARGET (see vite.config.js).
 */
import axios from 'axios';
import { DEFAULT_REVIEW_SETTINGS } from '../data/constants.js';

const RAW_API_URL = (import.meta.env.VITE_API_URL || 'http://203.88.119.83:8081/api/v1').replace(/\/+$/, '');
// In local dev, use Vite's `/api` proxy so remote backend CORS rules don't block requests.
export const API_URL = import.meta.env.DEV ? '/api/v1' : RAW_API_URL;
/** Socket.IO server origin: same origin when the API is a relative path (e.g. "/api/v1" behind the Vite proxy). */
export const SOCKET_URL = /^https?:\/\//.test(API_URL) ? new URL(API_URL).origin : undefined;

export const ENDPOINTS = {
  setup: '/users/first-admin',
  login: '/auth/login',
  refresh: '/auth/refresh',
  logout: '/auth/logout',
  session: '/auth/me',
  password: '/users/me/password',
  projects: '/projects',
  users: '/users',
  directory: '/users',
  reviews: '/reviews',
  history: null, // Not implemented on backend (calling /reviews/history triggers 422 review_id parse error)
  signals: null, // Not implemented on backend
  notifications: '/notifications',
  notificationsReadAll: '/notifications/read-all',
  settings: '/settings',
  settingsWorkflow: '/settings/workflow',
  goals: '/goals',
  goalPlans: null, // Not implemented on backend
  cycles: '/reviews/periods',
  ai: '/ai/analyze',
};

/* ----------------------------- HTTP client ----------------------------- */

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

const TOKEN_KEY = 'profeed_access_token';
const REFRESH_KEY = 'profeed_refresh_token';
const USER_KEY = 'profeed_user';

const getToken = () => {
  try {
    return sessionStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
};
const getRefreshToken = () => {
  try {
    return sessionStorage.getItem(REFRESH_KEY);
  } catch {
    return null;
  }
};
const setSession = ({ accessToken, refreshToken, user }) => {
  try {
    if (accessToken) sessionStorage.setItem(TOKEN_KEY, accessToken);
    if (refreshToken) sessionStorage.setItem(REFRESH_KEY, refreshToken);
    if (user) sessionStorage.setItem(USER_KEY, JSON.stringify(user));
  } catch {
    /* ignore storage errors */
  }
};
const clearSession = () => {
  try {
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(REFRESH_KEY);
    sessionStorage.removeItem(USER_KEY);
  } catch {
    /* ignore storage errors */
  }
};
const getStoredUser = () => {
  try {
    const raw = sessionStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

function normalizeRole(role) {
  const r = String(role || '').toLowerCase();
  if (r === 'admin' || r === 'manager' || r === 'project_manager') return 'manager';
  if (r === 'hr') return 'hr';
  return 'employee';
}

function normalizeUser(u) {
  if (!u) return null;
  const fullName = u.fullName || u.name || u.email || '';
  const jobTitle = u.jobTitle || u.title || u.role || '';
  const department = u.department || u.dept || '';
  return {
    ...u,
    userId: u.userId ?? u.id,
    n: u.n ?? fullName,
    r: u.r ?? (normalizeRole(u.role) === 'manager' ? 'Lead' : 'Member'),
    t: u.t ?? jobTitle,
    name: fullName,
    title: jobTitle,
    dept: department,
    role: normalizeRole(u.role),
    rawRole: u.role,
    active: u.active ?? (u.status ? String(u.status).toUpperCase() === 'ACTIVE' : true),
  };
}

function extractErrorMessage(data, fallback) {
  if (data?.message) return data.message;
  if (data?.error) return data.error;
  if (typeof data?.detail === 'string') return data.detail;
  if (Array.isArray(data?.detail) && data.detail.length) {
    return (
      data.detail
        .map((e) => {
          const field = Array.isArray(e?.loc) ? e.loc.filter((p) => p !== 'body').join('.') : '';
          return field ? `${field}: ${e.msg}` : e?.msg;
        })
        .filter(Boolean)
        .join('; ') || fallback
    );
  }
  return fallback;
}

const NO_REFRESH_PATHS = new Set([ENDPOINTS.login, ENDPOINTS.refresh, ENDPOINTS.logout, ENDPOINTS.setup]);
let refreshInFlight = null;

export const api = axios.create({
  baseURL: API_URL,
  headers: { Accept: 'application/json' },
});

const refreshClient = axios.create({
  baseURL: API_URL,
  headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
});

/** Exchange refreshToken for a new accessToken + refreshToken (single-flight to avoid concurrent races). */
async function refreshAccessToken() {
  const refreshToken = getRefreshToken();
  if (!refreshToken) return null;
  if (!refreshInFlight) {
    refreshInFlight = (async () => {
      try {
        const res = await refreshClient.post(ENDPOINTS.refresh, { refreshToken });
        const json = res.data;
        const tokens = json?.data ?? json;
        if (!tokens?.accessToken) {
          clearSession();
          return null;
        }
        setSession({ accessToken: tokens.accessToken, refreshToken: tokens.refreshToken || refreshToken });
        return tokens.accessToken;
      } catch (err) {
        if (err?.response) clearSession();
        return null;
      } finally {
        refreshInFlight = null;
      }
    })();
  }
  return refreshInFlight;
}

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  if (config.data !== undefined) config.headers['Content-Type'] = 'application/json';
  return config;
});

api.interceptors.response.use(
  (response) => {
    if (response.status === 204) return null;
    const data = response.data;
    return data && typeof data === 'object' && !Array.isArray(data) && 'data' in data ? data.data : data;
  },
  async (error) => {
    if (axios.isCancel(error) || error?.name === 'AbortError' || error?.code === 'ERR_CANCELED') {
      throw error;
    }
    const config = error?.config;
    const status = error?.response?.status;
    if (status === 401 && config && !config._retried && !NO_REFRESH_PATHS.has(config.url) && getRefreshToken()) {
      config._retried = true;
      const newToken = await refreshAccessToken();
      if (newToken) {
        config.headers.Authorization = `Bearer ${newToken}`;
        return api(config);
      }
    }
    if (!error?.response) {
      throw new ApiError('Cannot reach the backend API server.', 0);
    }
    const fallback =
      status === 401
        ? 'Your session has expired. Please sign in again.'
        : status >= 502
          ? 'The backend API server is not responding.'
          : `Request failed (${status}).`;
    throw new ApiError(extractErrorMessage(error.response.data, fallback), status);
  },
);

function http(path, { method = 'GET', body, signal } = {}) {
  return api.request({
    url: path,
    method,
    data: body,
    signal,
  });
}

export default api;

/* ------------------------------- Auth API ------------------------------ */

/** { needsSetup } — legacy helper. */
export const getSetupStatus = () => Promise.resolve({ needsSetup: false });
/** First run: POST /api/v1/users/first-admin (first admin is Manager). Signs in automatically if no token is returned. */
export async function setupWorkspace(input) {
  const email = String(input?.email || '').trim();
  const password = String(input?.password || '');
  const fullName = String(input?.fullName || input?.name || '').trim();
  const created = await http(ENDPOINTS.setup, {
    method: 'POST',
    body: { email, password, fullName },
  });
  if (created?.accessToken || created?.refreshToken) {
    const user = normalizeUser(created?.user || created);
    setSession({ accessToken: created.accessToken, refreshToken: created.refreshToken, user });
    return user;
  }
  return login({ email, password });
}
export async function login({ email, password }) {
  const payload = await http(ENDPOINTS.login, { method: 'POST', body: { email, password } });
  const user = normalizeUser(payload?.user || payload);
  if (payload?.accessToken || payload?.refreshToken) {
    setSession({ accessToken: payload.accessToken, refreshToken: payload.refreshToken, user });
  } else {
    setSession({ user });
  }
  return user;
}
/** Manually trigger POST /auth/refresh. */
export const refreshSession = () => refreshAccessToken();
/** Calls POST /auth/logout with Bearer token and always clears local session storage. */
export async function logout() {
  try {
    if (getToken()) await http(ENDPOINTS.logout, { method: 'POST' });
  } catch {
    // Ignore logout API errors; always clear local tokens.
  } finally {
    clearSession();
  }
}
/** Calls GET /auth/me (refreshing token first if only refreshToken is stored). */
export async function restoreSession() {
  if (!getToken() && getRefreshToken()) {
    const refreshed = await refreshAccessToken();
    if (!refreshed) return null;
  }
  if (!getToken()) return null;
  try {
    const me = await http(ENDPOINTS.session);
    const user = normalizeUser(me?.user || me);
    setSession({ user });
    return user;
  } catch (err) {
    if (err.status === 401) {
      clearSession();
      return null;
    }
    if (err.status === 404) return getStoredUser();
    throw err;
  }
}
/** POST /api/v1/users/me/password */
export const changePassword = (currentPassword, newPassword) =>
  http(ENDPOINTS.password, {
    method: 'POST',
    body: { currentPassword, newPassword },
  });

/* ---------------------------- Workspace API ---------------------------- */

/** Safe GET for workspace lists: keeps 401 propagating, logs and falls back to [] on other mismatches. */
async function safeList(path, { signal } = {}) {
  try {
    const res = await http(path, { signal });
    if (Array.isArray(res)) return res;
    if (Array.isArray(res?.items)) return res.items;
    return [];
  } catch (err) {
    if (err.status === 401) throw err;
    console.warn(`[api] ${path} failed (${err.status}): ${err.message}`);
    return [];
  }
}

/** Everything the signed-in user may see. The server filters by role. */
export async function fetchWorkspace(user, { signal } = {}) {
  const staff = user.role === 'manager' || user.role === 'hr';
  const [projects, allUsers, reviews, notifications, settings, goals, cycles] = await Promise.all([
    safeList(ENDPOINTS.projects, { signal }),
    safeList(`${ENDPOINTS.users}?offset=0&limit=100`, { signal }),
    safeList(ENDPOINTS.reviews, { signal }),
    safeList(ENDPOINTS.notifications, { signal }),
    http(ENDPOINTS.settings, { signal }).catch(() => DEFAULT_REVIEW_SETTINGS),
    safeList(ENDPOINTS.goals, { signal }),
    safeList(ENDPOINTS.cycles, { signal }),
  ]);
  const history = [];
  const signals = [];
  const goalPlans = [];
  const people = allUsers.map(normalizeUser);
  const users = people.filter((u) => u.active !== false);
  const normalizedProjects = await Promise.all(
    projects.map(async (raw) => {
      const p = normalizeProject(raw);
      if (p?.t?.length || p?.id == null) return p;
      try {
        const members = await getProjectMembers(p.id);
        const list = Array.isArray(members) ? members : Array.isArray(members?.items) ? members.items : [];
        p.members = list;
        p.t = list.filter((m) => m.active !== false).map((m) => m.employeeId ?? m.userId ?? m.id);
      } catch (err) {
        console.warn(`[api] /projects/${p.id}/members failed (${err.status}): ${err.message}`);
      }
      return p;
    }),
  );
  return {
    projects: normalizedProjects,
    users,
    reviews,
    history,
    signals,
    notifications,
    settings,
    goals,
    goalPlans,
    people: staff ? people : [],
    cycles,
  };
}

/* ------------------------------- People -------------------------------- */
function toBackendRole(role) {
  const r = String(role || 'EMPLOYEE').toUpperCase();
  if (['ADMIN', 'MANAGER', 'PROJECT_MANAGER', 'EMPLOYEE'].includes(r)) return r;
  if (r === 'HR') return 'ADMIN';
  return 'EMPLOYEE';
}

/** GET /api/v1/users?offset&limit&role&search */
export async function getUsers({ offset = 0, limit = 50, role, search } = {}, { signal } = {}) {
  const params = new URLSearchParams({ offset: String(offset), limit: String(limit) });
  if (role) params.set('role', toBackendRole(role));
  if (search) params.set('search', search);
  const res = await http(`${ENDPOINTS.users}?${params.toString()}`, { signal });
  const list = Array.isArray(res) ? res : Array.isArray(res?.items) ? res.items : [];
  return list.map(normalizeUser);
}

/** GET /api/v1/users/{user_id} */
export const getUserById = async (userId) =>
  normalizeUser(await http(`${ENDPOINTS.users}/${encodeURIComponent(userId)}`));

/** POST /api/v1/users */
export const createUser = async (input) =>
  normalizeUser(
    await http(ENDPOINTS.users, {
      method: 'POST',
      body: {
        email: String(input.email || '').trim(),
        password: String(input.password || ''),
        fullName: String(input.fullName || input.name || '').trim(),
        role: toBackendRole(input.role),
        employeeCode: input.employeeCode ?? '',
        department: input.department ?? input.dept ?? '',
        jobTitle: input.jobTitle ?? input.title ?? '',
        managerId: input.managerId != null && input.managerId !== '' ? Number(input.managerId) : 0,
      },
    }),
  );

/** PUT /api/v1/users/{user_id} */
export const updateUser = async (id, changes) =>
  normalizeUser(
    await http(`${ENDPOINTS.users}/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: {
        email: changes.email,
        fullName: changes.fullName ?? changes.name,
        role: changes.role ? toBackendRole(changes.role) : undefined,
        status:
          changes.status ?? (changes.active === false ? 'INACTIVE' : changes.active === true ? 'ACTIVE' : undefined),
        employeeCode: changes.employeeCode,
        department: changes.department ?? changes.dept,
        jobTitle: changes.jobTitle ?? changes.title,
        managerId: changes.managerId != null && changes.managerId !== '' ? Number(changes.managerId) : undefined,
      },
    }),
  );

/* ------------------------------ Projects ------------------------------- */
const titleCase = (v) => (v ? String(v).charAt(0).toUpperCase() + String(v).slice(1).toLowerCase() : v);

function normalizeProject(p) {
  if (!p) return p;
  return {
    ...p,
    n: p.n ?? p.name ?? '',
    c: p.c ?? p.clientName ?? '',
    pr: p.pr ?? titleCase(p.priority || 'MEDIUM'),
    s: p.s ?? p.startDate ?? '',
    e: p.e ?? p.endDate ?? '',
    t: Array.isArray(p.t) ? p.t : Array.isArray(p.memberIds) ? p.memberIds : [],
  };
}

function toProjectPayload(input, { includeStatus = false } = {}) {
  const currentUser = getStoredUser();
  const payload = {
    name: input.name ?? input.n ?? '',
    clientName: input.clientName ?? input.c ?? '',
    description: input.description ?? input.desc ?? '',
    projectManagerId: Number(input.projectManagerId ?? currentUser?.id ?? 0),
    startDate: input.startDate ?? input.s ?? null,
    endDate: input.endDate ?? input.e ?? null,
    priority: String(input.priority ?? input.pr ?? 'MEDIUM').toUpperCase(),
  };
  if (includeStatus && input.status != null) payload.status = input.status;
  return payload;
}

/** GET /api/v1/projects/{project_id} */
export const getProject = async (projectId) =>
  normalizeProject(await http(`${ENDPOINTS.projects}/${encodeURIComponent(projectId)}`));

/** POST /api/v1/projects — accepts either FastAPI fields or UI shorthand { n, c, pr, s, e, t }. */
export async function createProject(input) {
  const created = await http(ENDPOINTS.projects, { method: 'POST', body: toProjectPayload(input) });
  const project = normalizeProject(created);
  // If UI provided team member IDs (`t`), attach each member via POST /projects/{id}/members.
  if (Array.isArray(input?.t) && input.t.length && project?.id != null) {
    const startDate = input.startDate ?? input.s ?? null;
    const endDate = input.endDate ?? input.e ?? null;
    await Promise.allSettled(
      input.t.map((employeeId) =>
        addProjectMember(project.id, {
          employeeId: Number(employeeId),
          assignedRole: 'MEMBER',
          startDate,
          endDate,
        }),
      ),
    );
    project.t = input.t;
  }
  return project;
}

/** PUT /api/v1/projects/{project_id} */
export const updateProject = async (projectId, input) =>
  normalizeProject(
    await http(`${ENDPOINTS.projects}/${encodeURIComponent(projectId)}`, {
      method: 'PUT',
      body: toProjectPayload(input, { includeStatus: true }),
    }),
  );

/** GET /api/v1/projects/{project_id}/members */
export const getProjectMembers = (projectId) => http(`${ENDPOINTS.projects}/${encodeURIComponent(projectId)}/members`);

/** POST /api/v1/projects/{project_id}/members */
export const addProjectMember = (
  projectId,
  { employeeId, assignedRole = 'MEMBER', startDate = null, endDate = null },
) =>
  http(`${ENDPOINTS.projects}/${encodeURIComponent(projectId)}/members`, {
    method: 'POST',
    body: { employeeId: Number(employeeId), assignedRole, startDate, endDate },
  });

/** DELETE /api/v1/projects/{project_id}/members/{employee_id} (204 No Content) */
export const removeProjectMember = (projectId, employeeId) =>
  http(`${ENDPOINTS.projects}/${encodeURIComponent(projectId)}/members/${encodeURIComponent(employeeId)}`, {
    method: 'DELETE',
  });

/* ---------------------------- Reviews/settings ------------------------- */
/** Payload: { review, meta } → { review, historyItem } */
export const createReview = (payload) => http(ENDPOINTS.reviews, { method: 'POST', body: payload });
/** "Submit project feedback" form → { review, historyItem } */
export const createQuickReview = (input) => http(ENDPOINTS.reviews, { method: 'POST', body: { quick: input } });
export const updateSignal = (id, changes) =>
  http(`${ENDPOINTS.signals}/${encodeURIComponent(id)}`, { method: 'PATCH', body: changes });
export const markNotificationsRead = (ids = []) => {
  if (Array.isArray(ids) && ids.length === 1) {
    return http(`${ENDPOINTS.notifications}/${encodeURIComponent(ids[0])}/read`, { method: 'POST', body: {} });
  }
  return http(ENDPOINTS.notificationsReadAll, { method: 'POST', body: {} });
};
export const saveReviewSettings = (settings) => http(ENDPOINTS.settingsWorkflow, { method: 'PUT', body: settings });

/* -------------------------- Appraisal cycles (HR) ---------------------- */
export const createCycle = (input) => http(ENDPOINTS.cycles, { method: 'POST', body: input });
export const updateCycle = (id, changes) =>
  http(`${ENDPOINTS.cycles}/${encodeURIComponent(id)}`, { method: 'PATCH', body: changes });
export const deleteCycle = (id) => http(`${ENDPOINTS.cycles}/${encodeURIComponent(id)}`, { method: 'DELETE' });
/** action: publish | close */
/** HR: remind everyone with a pending step → { sent, byStatus } */
export const remindCycle = (id) =>
  http(`${ENDPOINTS.cycles}/${encodeURIComponent(id)}/remind`, { method: 'POST', body: {} });
/** Manager/HR: remind one employee → { sent, status, plan } */
export const remindEmployee = (u, period) =>
  http(`${ENDPOINTS.goalPlans}/${encodeURIComponent(u)}/${encodeURIComponent(period)}/remind`, {
    method: 'POST',
    body: {},
  });
export const cycleAction = (id, action) =>
  http(`${ENDPOINTS.cycles}/${encodeURIComponent(id)}/${action}`, { method: 'POST', body: {} });

/* ------------------------------ Goals API ------------------------------ */
/* The `user` argument is kept for call-site compatibility; the server uses the session. */
export const createGoal = (input) => http(ENDPOINTS.goals, { method: 'POST', body: input });
export const updateGoal = (id, changes) =>
  http(`${ENDPOINTS.goals}/${encodeURIComponent(id)}`, { method: 'PATCH', body: changes });
export const deleteGoal = (id) => http(`${ENDPOINTS.goals}/${encodeURIComponent(id)}`, { method: 'DELETE' });
export const goalAction = (id, action, payload) =>
  http(`${ENDPOINTS.goals}/${encodeURIComponent(id)}/${action}`, { method: 'POST', body: payload || {} });
export const goalPlanAction = (u, period, action, payload) =>
  http(`${ENDPOINTS.goalPlans}/${encodeURIComponent(u)}/${encodeURIComponent(period)}/${action}`, {
    method: 'POST',
    body: payload || {},
  });

/* ------------------------------- AI API -------------------------------- */
/**
 * AI rating suggestion for feedback text (OpenAI on the server when configured, otherwise its built-in analyser).
 * Result: { overallRating, delivery, collaboration: { score, confidence, rationale }, summary, source }
 */
export const analyzeFeedback = ({ strengths, developmentAreas }, { signal } = {}) =>
  http(ENDPOINTS.ai, { method: 'POST', body: { strengths, developmentAreas }, signal });
