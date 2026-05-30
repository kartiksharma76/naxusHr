import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getAllReviews, createReview } from '../api/performanceService';
import { getEmployees } from '../api/employeeService';
import { motion } from 'framer-motion';
import { Target, Star, MessageSquare, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import Modal from '../components/ui/Modal';

const Performance: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const initialFormState = {
    employeeId: 0,
    reviewerId: 1, // Assuming admin/hr is id 1 for now
    reviewDate: new Date().toISOString().split('T')[0],
    rating: 5,
    kpis: '',
    comments: ''
  };
  const [formData, setFormData] = useState(initialFormState);

  const queryClient = useQueryClient();

  const { data: reviews = [], isLoading } = useQuery({
    queryKey: ['performance'],
    queryFn: getAllReviews,
  });

  const { data: employees = [] } = useQuery({
    queryKey: ['employees'],
    queryFn: getEmployees,
  });

  const createMutation = useMutation({
    mutationFn: createReview,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['performance'] });
      toast.success('Performance review created successfully!');
      setIsModalOpen(false);
      setFormData(initialFormState);
    },
    onError: () => toast.error('Failed to create review'),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.employeeId) {
      toast.error('Please select an employee');
      return;
    }
    createMutation.mutate(formData);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Performance Reviews</h1>
          <p className="text-slate-500 mt-1">Track employee ratings, KPIs, and growth trends.</p>
        </div>
        <button 
          onClick={() => {
            setFormData(prev => ({ ...prev, employeeId: employees.length > 0 ? employees[0].id : 0 }));
            setIsModalOpen(true);
          }}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-lg font-medium flex items-center transition-colors shadow-sm shadow-indigo-200"
        >
          <Plus size={18} className="mr-2" />
          New Review
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {isLoading ? (
            <div className="col-span-full py-12 flex justify-center">
              <div className="animate-pulse flex flex-col items-center text-slate-400">
                <div className="w-8 h-8 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin mb-4"></div>
                Loading reviews...
              </div>
            </div>
        ) : reviews.length === 0 ? (
            <div className="col-span-full bg-white rounded-2xl p-12 text-center text-slate-400 shadow-sm border border-slate-100">
                No performance reviews found.
            </div>
        ) : (
            reviews.map((review, idx) => (
                <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: idx * 0.05 }}
                    key={review.id}
                    className="bg-white border border-slate-200 rounded-xl p-5 hover:shadow-md transition-all group"
                >
                    <div className="flex justify-between items-start mb-4">
                        <h3 className="font-semibold text-lg text-slate-800">{review.employeeName}</h3>
                        <div className="flex items-center bg-amber-100 text-amber-700 px-2 py-1 rounded font-bold text-sm">
                            <Star size={14} className="mr-1 fill-amber-500" /> {review.rating}/5
                        </div>
                    </div>
                    <div className="space-y-3">
                        <div className="flex items-start gap-2">
                            <Target size={16} className="text-indigo-500 mt-0.5 shrink-0" />
                            <p className="text-sm text-slate-600 line-clamp-2"><span className="font-medium">KPIs:</span> {review.kpis || 'Not specified'}</p>
                        </div>
                        <div className="flex items-start gap-2">
                            <MessageSquare size={16} className="text-purple-500 mt-0.5 shrink-0" />
                            <p className="text-sm text-slate-600 line-clamp-2"><span className="font-medium">Feedback:</span> {review.comments}</p>
                        </div>
                    </div>
                    <div className="mt-4 pt-4 border-t border-slate-100 flex justify-between text-xs text-slate-400">
                        <span>Reviewed by: {review.reviewerName}</span>
                        <span>{review.reviewDate}</span>
                    </div>
                </motion.div>
            ))
        )}
      </div>
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="New Performance Review"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Employee</label>
            <select
              value={formData.employeeId}
              onChange={(e) => setFormData({ ...formData, employeeId: Number(e.target.value) })}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-white"
            >
              <option value={0}>Select Employee</option>
              {employees.map((emp) => (
                <option key={emp.id} value={emp.id}>{emp.firstName} {emp.lastName}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Rating (1-5)</label>
              <input
                type="number"
                min="1"
                max="5"
                value={formData.rating}
                onChange={(e) => setFormData({ ...formData, rating: Number(e.target.value) })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Review Date</label>
              <input
                type="date"
                value={formData.reviewDate}
                onChange={(e) => setFormData({ ...formData, reviewDate: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                required
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">KPIs Evaluated</label>
            <input
              type="text"
              value={formData.kpis}
              onChange={(e) => setFormData({ ...formData, kpis: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              placeholder="e.g. Sales Target, Communication, Leadership"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Feedback/Comments</label>
            <textarea
              value={formData.comments}
              onChange={(e) => setFormData({ ...formData, comments: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              placeholder="Detailed feedback..."
              rows={4}
            />
          </div>
          <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 text-slate-600 font-medium hover:bg-slate-50 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={createMutation.isPending}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg transition-colors disabled:opacity-50"
            >
              {createMutation.isPending ? 'Saving...' : 'Submit Review'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Performance;
