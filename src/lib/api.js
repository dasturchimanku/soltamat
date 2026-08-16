const TOKEN_KEY = "oynur_admin_token";

export const getToken = () => localStorage.getItem(TOKEN_KEY) || "";
export const setToken = (t) => localStorage.setItem(TOKEN_KEY, t);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

async function request(url, options = {}) {
    const headers = { ...(options.headers || {}) };
    if (options.body && !(options.body instanceof FormData)) {
        headers["Content-Type"] = "application/json";
    }
    if (options.auth !== false) {
        const t = getToken();
        if (t) headers.Authorization = `Bearer ${t}`;
    }

    const res = await fetch(url, {
        ...options,
        headers,
        body: options.body instanceof FormData ? options.body : options.body ? JSON.stringify(options.body) : undefined,
    });

    let data = null;
    const ct = res.headers.get("content-type") || "";
    if (ct.includes("application/json")) data = await res.json().catch(() => null);

    if (!res.ok) {
        if (res.status === 401 && options.auth !== false) clearToken();
        throw new Error(data?.error || `Request failed (${res.status})`);
    }
    return data;
}

/* ---------------- Public ---------------- */
export const api = {
    health: () => request("/api/health", { auth: false }),
    content: () => request("/api/content", { auth: false }),
    estimate: (payload) => request("/api/estimate", { method: "POST", body: payload, auth: false }),
    contact: (payload) => request("/api/contact", { method: "POST", body: payload, auth: false }),

    /* ---------------- Auth ---------------- */
    login: (password) => request("/api/login", { method: "POST", body: { password }, auth: false }),
    me: () => request("/api/me"),
    changePassword: (password) => request("/api/admin/password", { method: "POST", body: { password } }),

    /* ---------------- Settings ---------------- */
    getSettings: () => request("/api/admin/settings"),
    saveSettings: (body) => request("/api/admin/settings", { method: "PUT", body }),

    /* ---------------- Uploads ---------------- */
    listUploads: () => request("/api/uploads"),
    deleteUpload: (url) => request(`/api/uploads?url=${encodeURIComponent(url)}`, { method: "DELETE" }),
    upload: (file) => {
        const fd = new FormData();
        fd.append("file", file);
        return request("/api/upload", { method: "POST", body: fd });
    },

    /* ---------------- Collections ---------------- */
    list: (name) => request(`/api/admin/${name}`),
    create: (name, body) => request(`/api/admin/${name}`, { method: "POST", body }),
    update: (name, id, body) => request(`/api/admin/${name}/${id}`, { method: "PUT", body }),
    remove: (name, id) => request(`/api/admin/${name}/${id}`, { method: "DELETE" }),
    reorder: (name, ids) => request(`/api/admin/${name}/reorder`, { method: "POST", body: { ids } }),

    /* ---------------- Leads ---------------- */
    leads: () => request("/api/admin/leads"),
    updateLead: (id, body) => request(`/api/admin/leads/${id}`, { method: "PUT", body }),
    deleteLead: (id) => request(`/api/admin/leads/${id}`, { method: "DELETE" }),
};

export default api;
