import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getAllAttendance, checkIn, checkOut } from '../api/attendanceService';
import { getEmployees } from '../api/employeeService';
import { motion } from 'framer-motion';
import { Calendar as CalendarIcon, Clock, CheckCircle2, XCircle, UserCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import Modal from '../components/ui/Modal';

const getLocalDateString = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const Attendance: React.FC = () => {
  const [selectedDate, setSelectedDate] = useState<string>(getLocalDateString());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<number>(0);
  
  const queryClient = useQueryClient();

  const { data: attendanceList = [], isLoading } = useQuery({
    queryKey: ['attendance'],
    queryFn: getAllAttendance,
  });

  const { data: employees = [] } = useQuery({
    queryKey: ['employees'],
    queryFn: getEmployees,
  });

  const checkInMutation = useMutation({
    mutationFn: checkIn,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['attendance'] });
      toast.success('Checked in successfully!');
      setIsModalOpen(false);
    },
    onError: () => toast.error('Failed to check in (maybe already checked in?)'),
  });

  const checkOutMutation = useMutation({
    mutationFn: checkOut,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['attendance'] });
      toast.success('Checked out successfully!');
      setIsModalOpen(false);
    },
    onError: () => toast.error('Failed to check out'),
  });

  const handleCheckIn = () => {
    if (!selectedEmployeeId) {
      toast.error('Please select an employee');
      return;
    }
    checkInMutation.mutate(selectedEmployeeId);
  };

  const handleCheckOut = () => {
    if (!selectedEmployeeId) {
      toast.error('Please select an employee');
      return;
    }
    checkOutMutation.mutate(selectedEmployeeId);
  };

  const filteredAttendance = attendanceList.filter(record => 
    record.date === selectedDate
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Attendance Tracking</h1>
          <p className="text-slate-500 mt-1">Monitor daily employee check-ins and working hours.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center bg-white rounded-lg border border-slate-200 px-4 py-2 shadow-sm">
            <CalendarIcon size={18} className="text-indigo-500 mr-2" />
            <input 
              type="date" 
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="focus:outline-none bg-transparent text-sm font-medium text-slate-700"
            />
          </div>
          <button 
            onClick={() => {
              setSelectedEmployeeId(employees.length > 0 ? employees[0].id : 0);
              setIsModalOpen(true);
            }}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-lg font-medium flex items-center transition-colors shadow-sm shadow-indigo-200"
          >
            <UserCheck size={18} className="mr-2" />
            Mark Attendance
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
        <div className="bg-indigo-600 rounded-2xl p-6 text-white shadow-lg shadow-indigo-200">
          <h3 className="text-indigo-100 font-medium text-sm">Present Today</h3>
          <p className="text-3xl font-bold mt-2">
            {filteredAttendance.filter(a => a.status === 'PRESENT').length}
          </p>
        </div>
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
          <h3 className="text-slate-500 font-medium text-sm">Late Arrivals</h3>
          <p className="text-3xl font-bold text-slate-800 mt-2">
            {filteredAttendance.filter(a => a.status === 'LATE').length}
          </p>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-slate-50 text-slate-500 font-medium border-b border-slate-100">
              <tr>
                <th className="px-6 py-4">Employee Name</th>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Check-In</th>
                <th className="px-6 py-4">Check-Out</th>
                <th className="px-6 py-4">Total Hours</th>
                <th className="px-6 py-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                    <div className="animate-pulse flex flex-col items-center">
                      <div className="w-8 h-8 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin mb-4"></div>
                      Loading attendance records...
                    </div>
                  </td>
                </tr>
              ) : filteredAttendance.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-400 flex flex-col items-center">
                    <Clock size={40} className="text-slate-200 mb-3" />
                    No attendance records found for {selectedDate}.
                  </td>
                </tr>
              ) : (
                filteredAttendance.map((record, idx) => (
                  <motion.tr 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    key={record.id} 
                    className="hover:bg-slate-50/80 transition-colors"
                  >
                    <td className="px-6 py-4 font-medium text-slate-800">
                      {record.employeeName}
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      {record.date}
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center text-slate-700 bg-slate-100 px-2 py-1 rounded">
                        <Clock size={14} className="mr-1.5 text-slate-400" />
                        {record.checkInTime || '--:--'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center text-slate-700 bg-slate-100 px-2 py-1 rounded">
                        <Clock size={14} className="mr-1.5 text-slate-400" />
                        {record.checkOutTime || '--:--'}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-medium text-indigo-600">
                      {record.totalHours ? `${record.totalHours.toFixed(1)} hrs` : '-'}
                    </td>
                    <td className="px-6 py-4">
                      {record.status === 'PRESENT' ? (
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-100 text-emerald-700">
                          <CheckCircle2 size={12} className="mr-1" /> Present
                        </span>
                      ) : record.status === 'LATE' ? (
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-amber-100 text-amber-700">
                          Late
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-rose-100 text-rose-700">
                          <XCircle size={12} className="mr-1" /> {record.status}
                        </span>
                      )}
                    </td>
                  </motion.tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Mark Attendance"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Employee</label>
            <select
              value={selectedEmployeeId}
              onChange={(e) => setSelectedEmployeeId(Number(e.target.value))}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-white"
            >
              <option value={0}>Select Employee</option>
              {employees.map((emp) => (
                <option key={emp.id} value={emp.id}>{emp.firstName} {emp.lastName}</option>
              ))}
            </select>
          </div>
          <div className="flex gap-4 mt-6">
            <button
              onClick={handleCheckIn}
              disabled={checkInMutation.isPending}
              className="flex-1 py-3 bg-emerald-500 hover:bg-emerald-600 text-white font-medium rounded-lg transition-colors disabled:opacity-50 flex items-center justify-center"
            >
              <CheckCircle2 size={20} className="mr-2" />
              {checkInMutation.isPending ? 'Processing...' : 'Check In'}
            </button>
            <button
              onClick={handleCheckOut}
              disabled={checkOutMutation.isPending}
              className="flex-1 py-3 bg-slate-800 hover:bg-slate-900 text-white font-medium rounded-lg transition-colors disabled:opacity-50 flex items-center justify-center"
            >
              <XCircle size={20} className="mr-2" />
              {checkOutMutation.isPending ? 'Processing...' : 'Check Out'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Attendance;
