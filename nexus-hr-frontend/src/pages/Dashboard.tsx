import React, { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Users, Building2, TrendingUp, Activity, CheckCircle, Clock } from 'lucide-react';
import { motion } from 'framer-motion';
import { getEmployees } from '../api/employeeService';
import { getDepartments } from '../api/departmentService';
import api from '../api/axios';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  LineChart, Line, Legend, Area, AreaChart
} from 'recharts';

const Dashboard: React.FC = () => {
  // Fetch real data
  const { data: employees = [], isLoading: isLoadingEmp } = useQuery({
    queryKey: ['employees'],
    queryFn: getEmployees,
  });

  const { data: departments = [], isLoading: isLoadingDept } = useQuery({
    queryKey: ['departments'],
    queryFn: getDepartments,
  });

  const { data: attendance = [], isLoading: isLoadingAtt } = useQuery({
    queryKey: ['attendance'],
    queryFn: async () => {
      const res = await api.get('/attendance');
      return res.data;
    },
  });

  const { data: leaves = [], isLoading: isLoadingLeaves } = useQuery({
    queryKey: ['leave-requests'],
    queryFn: async () => {
      const res = await api.get('/leaves');
      return res.data;
    },
  });

  // Calculate Real Stats
  const today = new Date().toISOString().split('T')[0];
  const presentToday = attendance.filter((a: any) => a.date === today && a.status === 'PRESENT').length;
  const pendingLeaves = leaves.filter((l: any) => l.status === 'PENDING').length;

  const stats = [
    { title: 'Total Employees', value: employees.length.toString(), icon: <Users size={24} className="text-indigo-600" />, change: 'Active', bg: 'bg-indigo-50' },
    { title: 'Departments', value: departments.length.toString(), icon: <Building2 size={24} className="text-purple-600" />, change: 'Active', bg: 'bg-purple-50' },
    { title: 'Present Today', value: presentToday.toString(), icon: <CheckCircle size={24} className="text-emerald-600" />, change: 'Updated', bg: 'bg-emerald-50' },
    { title: 'Pending Leaves', value: pendingLeaves.toString(), icon: <Clock size={24} className="text-amber-600" />, change: 'Action Required', bg: 'bg-amber-50' },
  ];

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  // Process data for charts
  const deptData = useMemo(() => {
    return departments.map(dept => {
      const count = employees.filter(emp => emp.departmentId === dept.id).length;
      return { name: dept.name, employees: count };
    });
  }, [departments, employees]);

  const recentLeaves = leaves.slice(-5).reverse();

  const isLoading = isLoadingEmp || isLoadingDept || isLoadingAtt || isLoadingLeaves;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Overview Dashboard</h1>
          <p className="text-slate-500 mt-1">Welcome back! Here's your real-time HR analytics.</p>
        </div>
      </div>

      {isLoading ? (
        <div className="py-12 flex justify-center">
          <div className="animate-pulse flex flex-col items-center text-slate-400">
            <div className="w-8 h-8 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin mb-4"></div>
            Loading analytics...
          </div>
        </div>
      ) : (
        <>
          <motion.div 
            variants={container}
            initial="hidden"
            animate="show"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {stats.map((stat, i) => (
              <motion.div key={i} variants={item} className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start">
                  <div className={`p-3 rounded-xl ${stat.bg}`}>
                    {stat.icon}
                  </div>
                  <span className={`text-xs font-medium px-2 py-1 rounded-full ${stat.change === 'Action Required' ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-500'}`}>
                    {stat.change}
                  </span>
                </div>
                <div className="mt-4">
                  <h3 className="text-slate-500 text-sm font-medium">{stat.title}</h3>
                  <p className="text-3xl font-bold text-slate-800 mt-1">{stat.value}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-8">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="lg:col-span-2 bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex flex-col"
            >
              <h3 className="font-bold text-slate-700 mb-6 flex items-center">
                <Activity size={18} className="mr-2 text-indigo-500"/>
                Employees by Department
              </h3>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={deptData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                    <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                    <Tooltip 
                      cursor={{fill: '#f8fafc'}}
                      contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}}
                    />
                    <Bar dataKey="employees" fill="#6366f1" radius={[4, 4, 0, 0]} maxBarSize={50} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex flex-col overflow-hidden"
            >
              <h3 className="font-bold text-slate-700 mb-4 flex items-center">
                <Clock size={18} className="mr-2 text-amber-500"/>
                Recent Leave Requests
              </h3>
              
              <div className="flex-1 overflow-y-auto pr-2">
                {recentLeaves.length === 0 ? (
                  <div className="h-full flex flex-col justify-center items-center text-slate-400">
                    <CheckCircle size={32} className="mb-2 text-emerald-300"/>
                    <p className="text-sm">No recent leaves.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {recentLeaves.map((leave: any) => (
                      <div key={leave.id} className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                        <div className="flex justify-between items-start mb-1">
                          <span className="font-medium text-slate-800 text-sm">{leave.employeeName}</span>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            leave.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-700' :
                            leave.status === 'REJECTED' ? 'bg-rose-100 text-rose-700' :
                            'bg-amber-100 text-amber-700'
                          }`}>
                            {leave.status}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mb-2">{leave.leaveType} Leave</p>
                        <p className="text-xs font-medium text-indigo-600 bg-indigo-50 inline-block px-2 py-1 rounded">
                          {leave.startDate} to {leave.endDate}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        </>
      )}
    </div>
  );
};

export default Dashboard;
