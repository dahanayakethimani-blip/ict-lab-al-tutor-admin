import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Users, FileCheck, AlertCircle, TrendingUp } from 'lucide-react';

const data = [
  { name: 'Unit 1', score: 85 },
  { name: 'Unit 3', score: 65 },
  { name: 'Unit 6', score: 72 },
  { name: 'Unit 9', score: 58 },
  { name: 'Unit 10', score: 80 },
];

const StatCard = ({ title, value, icon: Icon, color, trend }: any) => (
  <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-start justify-between hover:shadow-md transition-shadow">
    <div>
      <p className="text-gray-500 text-sm font-medium">{title}</p>
      <h3 className="text-3xl font-bold text-gray-800 mt-2">{value}</h3>
      <p className={`text-xs mt-2 font-medium ${trend.startsWith('+') ? 'text-green-600' : 'text-red-500'}`}>
        {trend} from last month
      </p>
    </div>
    <div className={`p-3 rounded-lg ${color}`}>
      <Icon size={24} className="text-white" />
    </div>
  </div>
);

const DashboardStats: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Total Students" 
          value="124" 
          icon={Users} 
          color="bg-blue-500" 
          trend="+12%" 
        />
        <StatCard 
          title="Assignments Active" 
          value="8" 
          icon={FileCheck} 
          color="bg-emerald-500" 
          trend="+2" 
        />
        <StatCard 
          title="Avg. Performance" 
          value="72%" 
          icon={TrendingUp} 
          color="bg-purple-500" 
          trend="+4%" 
        />
        <StatCard 
          title="Pending Review" 
          value="15" 
          icon={AlertCircle} 
          color="bg-orange-500" 
          trend="-5%" 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 mb-6">Average Class Performance by Syllabus Unit</h3>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#6B7280'}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#6B7280'}} />
                <Tooltip 
                  cursor={{fill: '#F3F4F6'}}
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                />
                <Bar dataKey="score" radius={[6, 6, 0, 0]} barSize={50}>
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.score < 60 ? '#EF4444' : '#3B82F6'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 mb-4">Recent Activity</h3>
          <div className="space-y-4">
            {[
              { text: "Kasun submitted 'Python Quiz'", time: "10 mins ago", type: "submission" },
              { text: "Unit 4 Assignment Published", time: "2 hours ago", type: "publish" },
              { text: "Amaya asked a question", time: "3 hours ago", type: "question" },
              { text: "New resource added to Unit 7", time: "1 day ago", type: "resource" },
              { text: "Weekly report generated", time: "2 days ago", type: "system" },
            ].map((item, idx) => (
              <div key={idx} className="flex items-start space-x-3 pb-3 border-b border-gray-50 last:border-0 last:pb-0">
                <div className={`w-2 h-2 mt-2 rounded-full ${
                  item.type === 'submission' ? 'bg-green-500' : 
                  item.type === 'publish' ? 'bg-blue-500' : 'bg-gray-300'
                }`} />
                <div>
                  <p className="text-sm text-gray-800 font-medium">{item.text}</p>
                  <p className="text-xs text-gray-500">{item.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardStats;