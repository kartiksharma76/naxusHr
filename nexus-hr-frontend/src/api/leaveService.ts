import api from './axios';

export interface LeaveRequest {
    id: number;
    employeeId: number;
    employeeName: string;
    type: 'SICK' | 'CASUAL' | 'PAID' | 'EMERGENCY';
    startDate: string;
    endDate: string;
    reason: string;
    status: 'PENDING' | 'APPROVED' | 'REJECTED';
    approvedById: number | null;
    approvedByName: string | null;
}

export const getAllLeaveRequests = async (): Promise<LeaveRequest[]> => {
    const response = await api.get('/leaves');
    return response.data;
};

export const getLeaveRequestsByEmployeeId = async (employeeId: number): Promise<LeaveRequest[]> => {
    const response = await api.get(`/leaves/employee/${employeeId}`);
    return response.data;
};

export const applyForLeave = async (leaveRequest: Partial<LeaveRequest>): Promise<LeaveRequest> => {
    const response = await api.post('/leaves', leaveRequest);
    return response.data;
};

export const updateLeaveStatus = async (
    leaveId: number, 
    status: 'APPROVED' | 'REJECTED', 
    approverId: number
): Promise<LeaveRequest> => {
    const response = await api.put(`/leaves/${leaveId}/status`, null, {
        params: { status, approverId }
    });
    return response.data;
};
