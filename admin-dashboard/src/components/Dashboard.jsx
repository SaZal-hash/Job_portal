import { useEffect, useState } from 'react';
import { Users, Briefcase, Building, FileText } from 'lucide-react';
import axios from 'axios';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalJobs: 0,
    totalCompanies: 0,
    totalApplications: 0,
  });
  
  const [chartData, setChartData] = useState({
    monthlyStats: [],
    categoryStats: [],
    applicationStatus: []
  });
  
  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];
  

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem('adminToken');
        const headers = { Authorization: `Bearer ${token}` };
        
        // Fetch basic stats
        const statsResponse = await axios.get('http://localhost:3001/api/v1/admin/stats', { headers });
        setStats(statsResponse.data);
        
        // Mock data for charts (replace with actual API calls)
        const monthlyData = [
          { name: 'Jan', users: 40, jobs: 24, applications: 100, companies: 15 },
          { name: 'Feb', users: 30, jobs: 13, applications: 80, companies: 12 },
          { name: 'Mar', users: 45, jobs: 18, applications: 120, companies: 18 },
          { name: 'Apr', users: 60, jobs: 38, applications: 150, companies: 25 },
          { name: 'May', users: 50, jobs: 28, applications: 140, companies: 22 },
          { name: 'Jun', users: 65, jobs: 33, applications: 180, companies: 30 },
        ];
        
        // Distribution data for pie chart
        const distributionData = [
          { name: 'Active Users', value: stats.totalUsers || 0 },
          { name: 'Total Jobs', value: stats.totalJobs || 0 },
          { name: 'Registered Companies', value: stats.totalCompanies || 0 },
          { name: 'Total Applications', value: stats.totalApplications || 0 },
        ];
        
        const applicationStatusData = [
          { name: 'Applied', value: 45 },
          { name: 'Reviewed', value: 25 },
          { name: 'Interview', value: 15 },
          { name: 'Rejected', value: 10 },
          { name: 'Hired', value: 5 },
        ];
        
        setChartData({
          monthlyStats: monthlyData,
          categoryStats: distributionData, // Using distribution data for the pie chart
          applicationStatus: applicationStatusData
        });
        
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      }
    };

    fetchData();
  }, []);

  const statCards = [
    {
      title: 'Total Users',
      value: stats.totalUsers,
      icon: Users,
      color: 'bg-gradient-to-r from-blue-500 to-blue-600',
      bgColor: 'bg-blue-50',
      textColor: 'text-blue-600',
      change: '+12%',
      changeType: 'increase'
    },
    {
      title: 'Active Jobs',
      value: stats.totalJobs,
      icon: Briefcase,
      color: 'bg-gradient-to-r from-green-500 to-green-600',
      bgColor: 'bg-green-50',
      textColor: 'text-green-600',
      change: '+8%',
      changeType: 'increase'
    },
    {
      title: 'Companies',
      value: stats.totalCompanies,
      icon: Building,
      color: 'bg-gradient-to-r from-purple-500 to-purple-600',
      bgColor: 'bg-purple-50',
      textColor: 'text-purple-600',
      change: '+5%',
      changeType: 'increase'
    },
    {
      title: 'Applications',
      value: stats.totalApplications,
      icon: FileText,
      color: 'bg-gradient-to-r from-orange-500 to-orange-600',
      bgColor: 'bg-orange-50',
      textColor: 'text-orange-600',
      change: '+15%',
      changeType: 'increase'
    },
  ];

  const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent, index, name }) => {
    const RADIAN = Math.PI / 180;
    const radius = innerRadius + (outerRadius - innerRadius) * 1.3;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);

    return (
      <text x={x} y={y} fill="#4B5563" textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central">
        {`${name}: ${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };

  return (
    <div className="w-full min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200 w-full">
        <div className="px-4 sm:px-6 lg:px-8 py-4 w-full">
          <h1 className="text-2xl font-bold text-gray-900">Dashboard Overview</h1>
          <p className="text-gray-600 mt-1">Welcome back! Here's what's happening with your job portal.</p>
        </div>
      </div>

      <div className="px-4 sm:px-6 lg:px-8 py-6 w-full">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8 w-full">
          {statCards.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <div key={index} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                    <p className="text-3xl font-bold text-gray-900 mt-2">{stat.value}</p>
                    <div className="flex items-center mt-2">
                      <span className={`text-sm font-medium ${stat.changeType === 'increase' ? 'text-green-600' : 'text-red-600'}`}>
                        {stat.change}
                      </span>
                      <span className="text-sm text-gray-500 ml-1">from last month</span>
                    </div>
                  </div>
                  <div className={`p-3 rounded-lg ${stat.color}`}>
                    <Icon className="h-6 w-6 text-white" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 w-full">
          {/* Monthly Stats Chart */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-6">Monthly Statistics</h2>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData.monthlyStats}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="users" fill="#3B82F6" name="Users" />
                  <Bar dataKey="jobs" fill="#10B981" name="Jobs" />
                  <Bar dataKey="applications" fill="#F59E0B" name="Applications" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
          
          {/* Platform Distribution Pie Chart */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-6">Platform Distribution</h2>
            <div className="h-80 flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData.categoryStats}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {chartData.categoryStats.map((entry, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={[
                          '#3B82F6', // Blue for Users
                          '#10B981', // Green for Jobs
                          '#8B5CF6', // Purple for Companies
                          '#F59E0B'  // Orange for Applications
                        ][index % 4]} 
                      />
                    ))}
                  </Pie>
                  <Tooltip 
                    formatter={(value, name) => [value, name]}
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
        
        
      </div>
    </div>
  );
};

export default Dashboard;