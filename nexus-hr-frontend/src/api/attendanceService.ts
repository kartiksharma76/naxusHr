import api from './axios';

export interface Attendance {
    id: number;
    employeeId: number;
    employeeName: string;
    date: string;
    checkInTime: string;
    checkOutTime: string | null;
    totalHours: number | null;
    status: 'PRESENT' | 'ABSENT' | 'HALF_DAY' | 'LATE';
}

export const getAllAttendance = async (): Promise<Attendance[]> => {
    const response = await api.get('/attendance');
    return response.data;
};

export const getAttendanceByEmployeeId = async (employeeId: number): Promise<Attendance[]> => {
    const response = await api.get(`/attendance/employee/${employeeId}`);
    return response.data;
};

export const checkIn = async (employeeId: number): Promise<Attendance> => {
    const response = await api.post(`/attendance/check-in/${employeeId}`);
    return response.data;
};

export const checkOut = async (employeeId: number): Promise<Attendance> => {
    const response = await api.post(`/attendance/check-out/${employeeId}`);
    return response.data;
};
