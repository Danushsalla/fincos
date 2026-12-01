import React, { useCallback, useEffect, useState } from 'react';
import { api } from './api';
import LandingPage from './components/LandingPage';
import Navbar from './components/Navbar';
import DashboardView from './components/DashboardView';
import ExpensesView from './components/ExpensesView';
import PersonalityView from './components/PersonalityView';
import MoodMateChat from './components/MoodMateChat';
import WhatIfSimulator from './components/WhatIfSimulator';

export default function App() {
  const [view, setView] = useState('landing'); // 'landing' | 'app'
  const [activeTab, setActiveTab] = useState('dashboard');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingDemo, setLoadingDemo] = useState(false);
  const [error, setError] = useState(null);

  const loadDashboard = useCallback(async () => {
    try {
      setError(null);
      const res = await api.fetchDashboard();
      setData(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleLoadDemo = async () => {
    setLoadingDemo(true);
    try {
      const res = await api.loadDemo();
      setData(res);
      setView('app');
      setActiveTab('dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingDemo(false);
    }
  };

  const handleAnalyzeClick = async () => {
    // If user has no data yet, still open the app cleanly (or they can click Load Demo Data)
    setView('app');
    setActiveTab('dashboard');
  };

  const handleUpdateIncome = async (income) => {
    const res = await api.updateIncome(income);
    setData(res);
  };

  const handleAddTx = async (tx) => {
    const res = await api.addTransaction(tx);
    setData(res);
  };

  const handleUpdateTx = async (id, tx) => {
    const res = await api.updateTransaction(id, tx);
    setData(res);
  };

  const handleDeleteTx = async (id) => {
    const res = await api.deleteTransaction(id);
    setData(res);
  };

  const handleUploadCsv = async (file) => {
    const res = await api.uploadCsv(file);
    setData(res);
    return res;
  };

  if (view === 'landing') {
    return (
      <LandingPage
        onAnalyzeClick={handleAnalyzeClick}
        onLoadDemoClick={handleLoadDemo}
        loadingDemo={loadingDemo}
      />
    );
  }

  return (
    <div className="min-h-screen bg-grid-pattern flex flex-col">
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onGoLanding={() => setView('landing')}
        personality={data?.analysis?.personality}
        onResetDemo={handleLoadDemo}
        loadingDemo={loadingDemo}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-7 sm:px-6">
        {error && (
          <div className="mb-6 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-200 flex items-center justify-between">
            <span>Backend connection issue: {error}</span>
            <button onClick={loadDashboard} className="underline font-semibold cursor-pointer">
              Retry
            </button>
          </div>
        )}

        {loading && !data ? (
          <div className="py-24 text-center text-sm text-slate-400">
            Loading MoneyMood analytics...
          </div>
        ) : (
          <>
            {activeTab === 'dashboard' && (
              <DashboardView
                data={data}
                onUpdateIncome={handleUpdateIncome}
                onNavigate={setActiveTab}
                onLoadDemo={handleLoadDemo}
                loadingDemo={loadingDemo}
              />
            )}
            {activeTab === 'expenses' && (
              <ExpensesView
                data={data}
                onAddTx={handleAddTx}
                onUpdateTx={handleUpdateTx}
                onDeleteTx={handleDeleteTx}
                onUploadCsv={handleUploadCsv}
                onLoadDemo={handleLoadDemo}
                loadingDemo={loadingDemo}
              />
            )}
            {activeTab === 'personality' && (
              <PersonalityView data={data} onNavigate={setActiveTab} />
            )}
            {activeTab === 'moodmate' && <MoodMateChat data={data} />}
            {activeTab === 'simulator' && (
              <WhatIfSimulator data={data} onNavigate={setActiveTab} />
            )}
          </>
        )}
      </main>
    </div>
  );
}

