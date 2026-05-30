import api from './axios';

export interface Employee {
    id: number;
    userId: number;
    email: string;
    firstName: string;
    lastName: string;
    phoneNumber: string;
    designation: string;
    salary: number;
    joiningDate: string;
    skills: string;
    profileImageUrl: string;
    departmentId: number;
    departmentName: string;
}

export const getEmployees = async (): Promise<Employee[]> => {
    const response = await api.get('/employees');
    return response.data;
};

export const createEmployee = async (employee: Partial<Employee>): Promise<Employee> => {
    const response = await api.post('/employees', employee);
    return response.data;
};

export const updateEmployee = async (id: number, employee: Partial<Employee>): Promise<Employee> => {
    const response = await api.put(`/employees/${id}`, employee);
    return response.data;
};

export const deleteEmployee = async (id: number): Promise<void> => {
    await api.delete(`/employees/${id}`);
};
