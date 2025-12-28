import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { useNavigate } from 'react-router-dom';

export const Login: React.FC = () => {
    const [apiKey, setApiKey] = useState('tenant-1-key');
    const [email, setEmail] = useState('agent1@techcorp.com');
    const { setTenantId, setUser } = useStore();
    const navigate = useNavigate();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();

        try {
            const response = await fetch('http://localhost:3000/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, apiKey, password: 'password123' }) // Using hardcoded password as per seed
            });

            if (!response.ok) {
                alert('Login failed');
                return;
            }

            const userData = await response.json();

            setTenantId(userData.tenantId);
            setUser({
                id: userData.id,
                email: userData.email,
                role: userData.role,
                department: userData.department,
                tenantId: userData.tenantId
            });

            navigate('/dashboard');
        } catch (error) {
            console.error('Login error', error);
            alert('Login error');
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-background">
            <div className="bg-surface p-8 rounded-xl shadow-lg w-full max-w-md border border-gray-700">
                <h1 className="text-2xl font-bold mb-6 text-white text-center">Agent Login</h1>
                <form onSubmit={handleLogin} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-400 mb-1">Tenant API Key</label>
                        <input
                            type="text"
                            value={apiKey}
                            onChange={e => setApiKey(e.target.value)}
                            className="w-full bg-gray-900 border border-gray-700 rounded p-2 text-white focus:outline-none focus:border-primary"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-400 mb-1">Email</label>
                        <input
                            type="email"
                            value={email}
                            onChange={e => setEmail(e.target.value)}
                            className="w-full bg-gray-900 border border-gray-700 rounded p-2 text-white focus:outline-none focus:border-primary"
                        />
                    </div>
                    <button
                        type="submit"
                        className="w-full bg-primary hover:bg-blue-600 text-white font-bold py-2 px-4 rounded transition-colors"
                    >
                        Login to Dashboard
                    </button>
                </form>
            </div>
        </div>
    );
};
