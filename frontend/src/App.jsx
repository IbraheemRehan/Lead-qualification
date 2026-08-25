import React, { useState, useEffect, useCallback } from 'react';
import Navbar from './components/Navbar';
import KanbanPipeline from './components/KanbanPipeline';
import AILeadEvaluator from './components/AILeadEvaluator';
import LeadTable from './components/LeadTable';
import LeadDetailDrawer from './components/LeadDetailDrawer';
import { api } from './services/api';
import { Flame, Zap, Clock, ShieldX, TrendingUp, CheckCircle2, AlertTriangle, X } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState('kanban');
  const [leads, setLeads] = useState([]);
  const [stages, setStages] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [auditLogs, setAuditLogs] = useState([]);
  const [selectedLead, setSelectedLead] = useState(null);
  const [loading, setLoading] = useState(false);
  const [toasts, setToasts] = useState([]);

  const addToast = (toast) => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, ...toast }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  };

  const removeToast = (id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const [leadsRes, stagesRes, analyticsRes, logsRes] = await Promise.all([
        api.getLeads(),
        api.getStages(),
        api.getDashboardAnalytics(),
        api.getAuditLogs(30)
      ]);

      setLeads(leadsRes.data || []);
      setStages(stagesRes.data || []);
      setAnalytics(analyticsRes.data || null);
      setAuditLogs(logsRes.data || []);
    } catch (err) {
      console.error('Failed to load qualification CRM data:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 5000);
    return () => clearInterval(interval);
  }, [loadData]);

  const handleUpdateStage = async (leadId, newStage) => {
    try {
      const res = await api.updateLeadStage(leadId, newStage);
      addToast({
        type: 'success',
        title: 'Stage Updated',
        message: `Lead moved to ${newStage.replace(/_/g, ' ')}.`
      });
      loadData();
      if (selectedLead && selectedLead.id === leadId) {
        setSelectedLead(res.data);
      }
    } catch (err) {
      addToast({ type: 'error', title: 'Update Failed', message: err.message });
    }
  };

  const handleDeleteLead = async (leadId) => {
    try {
      await api.deleteLead(leadId);
      addToast({ type: 'success', title: 'Lead Deleted', message: 'Lead record removed.' });
      loadData();
      if (selectedLead && selectedLead.id === leadId) {
        setSelectedLead(null);
      }
    } catch (err) {
      addToast({ type: 'error', title: 'Delete Failed', message: err.message });
    }
  };

  const handleClearLeads = async () => {
    try {
      await api.clearLeads();
      addToast({ type: 'success', title: 'Dataset Cleared', message: 'All stored leads removed. Ready for new AI evaluations.' });
      loadData();
      setSelectedLead(null);
    } catch (err) {
      addToast({ type: 'error', title: 'Clear Error', message: err.message });
    }
  };

  return (
    <div className="app-container">
      {/* Top Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onClearLeads={handleClearLeads}
        onRefresh={loadData}
        loading={loading}
      />

      <main className="main-content">
        {/* KPI Stats Bar */}
        {analytics && (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '14px',
            marginBottom: '20px'
          }}>
            {/* Total Leads Evaluated */}
            <div className="card" style={{ padding: '14px 18px' }}>
              <div style={{ fontSize: '0.7rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                Total Leads Evaluated
              </div>
              <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#0f172a', marginTop: '2px' }}>
                {analytics.totalLeads}
              </div>
              <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                All incoming inquiries
              </div>
            </div>

            {/* Sales Qualified (SQL) */}
            <div className="card" style={{ padding: '14px 18px', borderLeft: '4px solid #059669' }}>
              <div style={{ fontSize: '0.7rem', fontWeight: 600, color: '#059669', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Flame size={12} color="#059669" />
                <span>Sales Qualified (SQL)</span>
              </div>
              <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#059669', marginTop: '2px' }}>
                {analytics.sqlCount}
              </div>
              <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                Score &ge; 80 &bull; Fast-track AEs
              </div>
            </div>

            {/* Marketing Qualified (MQL) */}
            <div className="card" style={{ padding: '14px 18px', borderLeft: '4px solid #2563eb' }}>
              <div style={{ fontSize: '0.7rem', fontWeight: 600, color: '#2563eb', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Zap size={12} color="#2563eb" />
                <span>Marketing Qualified (MQL)</span>
              </div>
              <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#2563eb', marginTop: '2px' }}>
                {analytics.mqlCount}
              </div>
              <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                Score 55-79 &bull; SDR Discovery
              </div>
            </div>

            {/* Nurture Queue */}
            <div className="card" style={{ padding: '14px 18px', borderLeft: '4px solid #d97706' }}>
              <div style={{ fontSize: '0.7rem', fontWeight: 600, color: '#d97706', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Clock size={12} color="#d97706" />
                <span>Nurture Queue</span>
              </div>
              <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#d97706', marginTop: '2px' }}>
                {analytics.nurtureCount}
              </div>
              <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                Automated email drip
              </div>
            </div>

            {/* Average Seriousness Score */}
            <div className="card" style={{ padding: '14px 18px' }}>
              <div style={{ fontSize: '0.7rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                Avg Seriousness Score
              </div>
              <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#0f172a', marginTop: '2px' }}>
                {analytics.averageSeriousnessScore} <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>/ 100</span>
              </div>
              <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                Qualification Rate: {analytics.qualificationRatePercent}%
              </div>
            </div>
          </div>
        )}

        {/* Tab Content Views */}
        {activeTab === 'kanban' && (
          <KanbanPipeline
            leads={leads}
            stages={stages}
            onSelectLead={(lead) => setSelectedLead(lead)}
            onUpdateStage={handleUpdateStage}
          />
        )}

        {activeTab === 'evaluator' && (
          <AILeadEvaluator
            onLeadIngested={() => {
              loadData();
              setActiveTab('kanban');
            }}
            addToast={addToast}
          />
        )}

        {activeTab === 'records' && (
          <LeadTable
            leads={leads}
            stages={stages}
            onSelectLead={(lead) => setSelectedLead(lead)}
            onDeleteLead={handleDeleteLead}
            onUpdateStage={handleUpdateStage}
          />
        )}
      </main>

      {/* Slide-over Detail Drawer */}
      {selectedLead && (
        <LeadDetailDrawer
          lead={selectedLead}
          stages={stages}
          onClose={() => setSelectedLead(null)}
          onUpdateStage={handleUpdateStage}
        />
      )}

      {/* Toast Notification Container */}
      <div style={{
        position: 'fixed',
        bottom: '24px',
        right: '24px',
        zIndex: 200,
        display: 'flex',
        flexDirection: 'column',
        gap: '8px'
      }}>
        {toasts.map(toast => (
          <div
            key={toast.id}
            style={{
              background: '#ffffff',
              border: `1px solid ${toast.type === 'error' ? '#fecaca' : '#a7f3d0'}`,
              borderLeft: `4px solid ${toast.type === 'error' ? '#dc2626' : '#059669'}`,
              boxShadow: 'var(--shadow-lg)',
              borderRadius: '6px',
              padding: '12px 16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px',
              minWidth: '300px',
              maxWidth: '420px',
              animation: 'fadeIn 0.2s ease'
            }}
          >
            <div>
              <div style={{ fontSize: '0.8rem', fontWeight: 700, color: toast.type === 'error' ? '#991b1b' : '#065f46' }}>
                {toast.title}
              </div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', marginTop: '1px' }}>
                {toast.message}
              </div>
            </div>
            <button
              type="button"
              onClick={() => removeToast(toast.id)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
            >
              <X size={14} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
