import api from './axios';

export interface Department {
    id: number;
    name: string;
    description: string;
}

export const getDepartments = async (): Promise<Department[]> => {
    const response = await api.get('/departments');
    return response.data;
};

export const createDepartment = async (department: Partial<Department>): Promise<Department> => {
    const response = await api.post('/departments', department);
    return response.data;
};

export const updateDepartment = async (id: number, department: Partial<Department>): Promise<Department> => {
    const response = await api.put(`/departments/${id}`, department);
    return response.data;
};

export const deleteDepartment = async (id: number): Promise<void> => {
    await api.delete(`/departments/${id}`);
};
