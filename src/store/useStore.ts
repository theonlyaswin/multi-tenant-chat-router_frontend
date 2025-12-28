import { create } from 'zustand';

interface User {
    id: string;
    email: string;
    role: 'ADMIN' | 'AGENT';
    department?: string;
    tenantId: string;
}

interface AppState {
    tenantId: string | null;
    user: User | null;
    setTenantId: (id: string) => void;
    setUser: (user: User) => void;
    logout: () => void;
}

export const useStore = create<AppState>((set) => ({
    tenantId: localStorage.getItem('tenantId') || null,
    user: JSON.parse(localStorage.getItem('user') || 'null'),

    setTenantId: (id) => {
        localStorage.setItem('tenantId', id);
        set({ tenantId: id });
    },

    setUser: (user) => {
        localStorage.setItem('user', JSON.stringify(user));
        set({ user });
    },

    logout: () => {
        localStorage.removeItem('tenantId');
        localStorage.removeItem('user');
        set({ tenantId: null, user: null });
    }
}));
