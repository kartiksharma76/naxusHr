import api from './axios';

export interface Payroll {
    id: number;
    employeeId: number;
    employeeName: string;
    basicSalary: number;
    bonus: number;
    deductions: number;
    tax: number;
    pfEsi: number;
    netSalary: number;
    payPeriodStart: string;
    payPeriodEnd: string;
    paymentDate: string | null;
    status: 'DRAFT' | 'PROCESSED' | 'PAID';
}

export const getAllPayrolls = async (): Promise<Payroll[]> => {
    const response = await api.get('/payroll');
    return response.data;
};

export const getPayrollsByEmployeeId = async (employeeId: number): Promise<Payroll[]> => {
    const response = await api.get(`/payroll/employee/${employeeId}`);
    return response.data;
};

export const generatePayroll = async (
    employeeId: number, 
    periodStart: string, 
    periodEnd: string, 
    bonus?: number, 
    deductions?: number
): Promise<Payroll> => {
    const response = await api.post(`/payroll/generate/${employeeId}`, null, {
        params: { periodStart, periodEnd, bonus, deductions }
    });
    return response.data;
};

export const updatePayrollStatus = async (
    payrollId: number, 
    status: 'PROCESSED' | 'PAID'
): Promise<Payroll> => {
    const response = await api.put(`/payroll/${payrollId}/status`, null, {
        params: { status }
    });
    return response.data;
};
