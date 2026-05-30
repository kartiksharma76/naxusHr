import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getAllLeaveRequests, applyForLeave, updateLeaveStatus } from '../api/leaveService';
import { getEmployees } from '../api/employeeService';
import { motion } from 'framer-motion';
import { CalendarDays, CheckCircle2, XCircle, Clock, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import Modal from '../components/ui/Modal';

const LeaveRequests: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const initialFormState = {
    employeeId: 0,
    type: 'SICK' as const,
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
    reason: ''
  };
  const [formData, setFormData] = useState(initialFormState);

  const queryClient = useQueryClient();

  const { data: leaves = [], isLoading } = useQuery({
    queryKey: ['leaves'],
    queryFn: getAllLeaveRequests,
  });

  const { data: employees = [] } = useQuery({
    queryKey: ['employees'],
    queryFn: getEmployees,
  });

  const applyMutation = useMutation({
    mutationFn: applyForLeave,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leaves'] });
      toast.success('Leave requested successfully!');
      closeModal();
    },
    onError: () => toast.error('Failed to request leave'),
  });

  const updateStatusMutation = useMutation({
    mutationFn: (data: { id: number; status: 'APPROVED' | 'REJECTED'; approverId: number }) => 
        updateLeaveStatus(data.id, data.status, data.approverId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leaves'] });
      toast.success('Leave status updated!');
    },
    onError: () => toast.error('Failed to update status'),
  });

  const openModal = () => {
    setFormData({ ...initialFormState, employeeId: employees.length > 0 ? employees[0].id : 0 });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setFormData(initialFormState);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.employeeId) {
      toast.error('Please select an employee');
      return;
    }
    applyMutation.mutate(formData);
  };

  const getStatusBadge = (status: string) => {
    switch(status) {
      case 'APPROVED':
        return <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-100 text-emerald-700"><CheckCircle2 size={12} className="mr-1"/> Approved</span>;
      case 'REJECTED':
        return <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-rose-100 text-rose-700"><XCircle size={12} className="mr-1"/> Rejected</span>;
      default:
        return <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-amber-100 text-amber-700"><Clock size={12} className="mr-1"/> Pending</span>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Leave Requests</h1>
          <p className="text-slate-500 mt-1">Manage and approve employee time-off requests.</p>
        </div>
        <button 
          onClick={openModal}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-lg font-medium flex items-center transition-colors shadow-sm shadow-indigo-200"
        >
          <Plus size={18} className="mr-2" />
          Apply for Leave
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {isLoading ? (
            <div className="py-12 flex justify-center">
              <div className="animate-pulse flex flex-col items-center text-slate-400">
                <div className="w-8 h-8 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin mb-4"></div>
                Loading requests...
              </div>
            </div>
        ) : leaves.length === 0 ? (
            <div className="bg-white rounded-2xl p-12 text-center text-slate-400 shadow-sm border border-slate-100">
                No leave requests found.
            </div>
        ) : (
            leaves.map((leave, idx) => (
                <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    key={leave.id}
                    className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:shadow-md transition-shadow"
                >
                    <div className="flex flex-col">
                        <div className="flex items-center gap-3 mb-2">
                            <span className="font-semibold text-lg text-slate-800">{leave.employeeName}</span>
                            {getStatusBadge(leave.status)}
                            <span className="text-xs font-medium px-2 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
                                {leave.type}
                            </span>
                        </div>
                        <div className="text-slate-500 text-sm mt-1 flex items-center gap-4">
                            <span className="flex items-center gap-1.5"><CalendarDays size={14}/> {leave.startDate} to {leave.endDate}</span>
                        </div>
                        <p className="text-slate-700 text-sm mt-3 bg-slate-50 p-3 rounded-lg border border-slate-100">
                            <span className="font-medium">Reason: </span> {leave.reason || 'No reason provided.'}
                        </p>
                    </div>

                    <div className="flex gap-2 w-full md:w-auto mt-4 md:mt-0">
                        {leave.status === 'PENDING' && (
                            <>
                                <button 
                                  onClick={() => updateStatusMutation.mutate({ id: leave.id, status: 'APPROVED', approverId: 1 })}
                                  disabled={updateStatusMutation.isPending}
                                  className="flex-1 md:flex-none px-4 py-2 bg-emerald-50 text-emerald-600 hover:bg-emerald-600 hover:text-white rounded-lg font-medium transition-colors border border-emerald-200 hover:border-transparent"
                                >
                                    Approve
                                </button>
                                <button 
                                  onClick={() => updateStatusMutation.mutate({ id: leave.id, status: 'REJECTED', approverId: 1 })}
                                  disabled={updateStatusMutation.isPending}
                                  className="flex-1 md:flex-none px-4 py-2 bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white rounded-lg font-medium transition-colors border border-rose-200 hover:border-transparent"
                                >
                                    Reject
                                </button>
                            </>
                        )}
                        {leave.status !== 'PENDING' && leave.approvedByName && (
                             <span className="text-xs text-slate-400">Processed by: {leave.approvedByName}</span>
                        )}
                    </div>
                </motion.div>
            ))
        )}
      </div>
      <Modal
        isOpen={isModalOpen}
        onClose={closeModal}
        title="Apply for Leave"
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
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Leave Type</label>
            <select
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-white"
            >
              <option value="SICK">Sick Leave</option>
              <option value="CASUAL">Casual Leave</option>
              <option value="PAID">Paid Leave</option>
              <option value="EMERGENCY">Emergency</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Start Date</label>
              <input
                type="date"
                value={formData.startDate}
                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">End Date</label>
              <input
                type="date"
                value={formData.endDate}
                onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                required
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Reason</label>
            <textarea
              value={formData.reason}
              onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              placeholder="Reason for leave..."
              rows={3}
              required
            />
          </div>
          <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={closeModal}
              className="px-4 py-2 text-slate-600 font-medium hover:bg-slate-50 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={applyMutation.isPending}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg transition-colors disabled:opacity-50"
            >
              {applyMutation.isPending ? 'Submitting...' : 'Submit Request'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default LeaveRequests;
