import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import DashboardStats from './components/DashboardStats';
import StudentList from './components/StudentList';
import AssignmentManager from './components/AssignmentManager';
import PastPaperManager from './components/PastPaperManager';
import { ViewState } from './types';
import { Menu } from 'lucide-react';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<ViewState>(ViewState.DASHBOARD);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const renderContent = () => {
    switch (currentView) {
      case ViewState.DASHBOARD:
        return <DashboardStats />;
      case ViewState.STUDENTS:
        return <StudentList />;
      case ViewState.ASSIGNMENTS:
        return <AssignmentManager />;
      case ViewState.PAST_PAPERS:
        return <PastPaperManager />;
      default:
        return <DashboardStats />;
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50 font-sans text-slate-900">
      <Sidebar 
        currentView={currentView} 
        onChangeView={(view) => {
          setCurrentView(view);
          setIsMobileMenuOpen(false);
        }} 
      />

      {/* Mobile Header */}
      <div className="md:hidden fixed w-full bg-slate-900 text-white z-20 flex justify-between items-center p-4 shadow-md">
        <h1 className="font-bold text-lg">AL ICT LAB</h1>
        <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
          <Menu size={24} />
        </button>
      </div>

      {/* Mobile Menu Dropdown */}
      {isMobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-10 bg-slate-800/95 pt-20 px-6 space-y-4">
          <button onClick={() => { setCurrentView(ViewState.DASHBOARD); setIsMobileMenuOpen(false); }} className="block w-full text-left py-3 text-white border-b border-slate-700">Dashboard</button>
          <button onClick={() => { setCurrentView(ViewState.STUDENTS); setIsMobileMenuOpen(false); }} className="block w-full text-left py-3 text-white border-b border-slate-700">Students</button>
          <button onClick={() => { setCurrentView(ViewState.ASSIGNMENTS); setIsMobileMenuOpen(false); }} className="block w-full text-left py-3 text-white border-b border-slate-700">Assignments</button>
          <button onClick={() => { setCurrentView(ViewState.PAST_PAPERS); setIsMobileMenuOpen(false); }} className="block w-full text-left py-3 text-white border-b border-slate-700">Past Papers</button>
        </div>
      )}

      <main className="flex-1 md:ml-64 p-4 md:p-8 pt-20 md:pt-8 transition-all duration-300">
        <header className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              {currentView === ViewState.DASHBOARD ? 'Dashboard Overview' : 
               currentView === ViewState.STUDENTS ? 'Student Management' : 
               currentView === ViewState.PAST_PAPERS ? 'Past Papers & Exams' :
               'Assignments & Content'}
            </h1>
            <p className="text-slate-500 text-sm mt-1">
              Welcome back, Master Tutor.
            </p>
          </div>
          <div className="hidden md:flex items-center space-x-4">
            <div className="h-10 w-10 rounded-full bg-gradient-to-tr from-blue-500 to-teal-400 flex items-center justify-center text-white font-bold shadow-lg">
              T
            </div>
          </div>
        </header>

        <div className="animate-in fade-in duration-500">
          {renderContent()}
        </div>
      </main>
    </div>
  );
};

export default App;