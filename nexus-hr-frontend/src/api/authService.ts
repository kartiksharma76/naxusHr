import api from './axios';

export interface AuthResponse {
    token: string;
    email: string;
    roles: string[];
}

export const login = async (email: string, password: string):Promise<AuthResponse> => {
    const response = await api.post('/auth/login', { email, password });
    if (response.data.token) {
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data));
    }
    return response.data;
};

export const register = async (email: string, password: string, role: string, firstName: string, lastName: string):Promise<any> => {
    const response = await api.post('/auth/register', { email, password, role, firstName, lastName });
    return response.data;
};

export const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
};

export const isAuthenticated = () => {
    return !!localStorage.getItem('token');
};
