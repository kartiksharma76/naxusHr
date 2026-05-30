import api from './axios';

export interface PerformanceReview {
    id: number;
    employeeId: number;
    employeeName: string;
    reviewerId: number;
    reviewerName: string;
    reviewDate: string;
    rating: number;
    comments: string;
    kpis: string;
}

export const getAllReviews = async (): Promise<PerformanceReview[]> => {
    const response = await api.get('/performance');
    return response.data;
};

export const getReviewsByEmployeeId = async (employeeId: number): Promise<PerformanceReview[]> => {
    const response = await api.get(`/performance/employee/${employeeId}`);
    return response.data;
};

export const createReview = async (review: Partial<PerformanceReview>): Promise<PerformanceReview> => {
    const response = await api.post('/performance', review);
    return response.data;
};
