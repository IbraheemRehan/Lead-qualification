import React from 'react';
import { Columns3, Sparkles, TableProperties, RefreshCw, Trash2 } from 'lucide-react';

export default function Navbar({ activeTab, setActiveTab, onClearLeads, onRefresh, loading }) {
  return (
    <header style={{
      background: 'rgba(255, 255, 255, 0.95)',
      backdropFilter: 'blur(12px)',
      borderBottom: '1px solid #e2e8f0',
      position: 'sticky',
      top: 0,
      zIndex: 40,
      transition: 'all 0.2s ease'
    }}>
      <div style={{
        maxWidth: '1440px',
        margin: '0 auto',
        padding: '0 28px',
        height: '62px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        {/* Left: Clean Minimal Brand */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div>
            <h1 style={{
              fontSize: '1.05rem',
              fontWeight: 800,
              color: '#0f172a',
              letterSpacing: '-0.025em',
              margin: 0,
              lineHeight: 1.2
            }}>
              Lead Qualification
            </h1>
            <p style={{
              fontSize: '0.71rem',
              color: '#64748b',
              margin: 0,
              fontWeight: 500,
              letterSpacing: '-0.01em'
            }}>
              AI Seriousness Scoring &amp; Automated Stage Routing
            </p>
          </div>
        </div>

        {/* Center: Segmented Navigation Pills */}
        <nav style={{
          display: 'flex',
          gap: '3px',
          background: '#f1f5f9',
          padding: '4px',
          borderRadius: '8px',
          border: '1px solid #e2e8f0'
        }}>
          <button
            type="button"
            onClick={() => setActiveTab('kanban')}
            className="btn btn-sm"
            style={{
              background: activeTab === 'kanban' ? '#ffffff' : 'transparent',
              color: activeTab === 'kanban' ? '#0f172a' : '#64748b',
              boxShadow: activeTab === 'kanban' ? '0 1px 3px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04)' : 'none',
              border: activeTab === 'kanban' ? '1px solid #e2e8f0' : '1px solid transparent',
              fontWeight: activeTab === 'kanban' ? 700 : 500,
              fontSize: '0.78rem',
              padding: '6px 14px',
              borderRadius: '6px',
              transition: 'all 0.15s ease'
            }}
          >
            <Columns3 size={13} />
            <span>Kanban Pipeline</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('evaluator')}
            className="btn btn-sm"
            style={{
              background: activeTab === 'evaluator' ? '#ffffff' : 'transparent',
              color: activeTab === 'evaluator' ? '#0f172a' : '#64748b',
              boxShadow: activeTab === 'evaluator' ? '0 1px 3px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04)' : 'none',
              border: activeTab === 'evaluator' ? '1px solid #e2e8f0' : '1px solid transparent',
              fontWeight: activeTab === 'evaluator' ? 700 : 500,
              fontSize: '0.78rem',
              padding: '6px 14px',
              borderRadius: '6px',
              transition: 'all 0.15s ease'
            }}
          >
            <Sparkles size={13} />
            <span>Live AI Evaluator</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('records')}
            className="btn btn-sm"
            style={{
              background: activeTab === 'records' ? '#ffffff' : 'transparent',
              color: activeTab === 'records' ? '#0f172a' : '#64748b',
              boxShadow: activeTab === 'records' ? '0 1px 3px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04)' : 'none',
              border: activeTab === 'records' ? '1px solid #e2e8f0' : '1px solid transparent',
              fontWeight: activeTab === 'records' ? 700 : 500,
              fontSize: '0.78rem',
              padding: '6px 14px',
              borderRadius: '6px',
              transition: 'all 0.15s ease'
            }}
          >
            <TableProperties size={13} />
            <span>Lead Records</span>
          </button>
        </nav>

        {/* Right: Refresh & Clear Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="btn btn-secondary btn-sm"
            style={{
              fontSize: '0.76rem',
              fontWeight: 600,
              padding: '6px 12px',
              borderRadius: '6px'
            }}
            title="Refresh active pipeline leads"
          >
            <RefreshCw size={12} className={loading ? 'spin-animation' : ''} />
            <span>Refresh</span>
          </button>

          <button
            type="button"
            onClick={onClearLeads}
            disabled={loading}
            className="btn btn-secondary btn-sm"
            style={{
              fontSize: '0.76rem',
              fontWeight: 600,
              padding: '6px 12px',
              borderRadius: '6px',
              color: '#64748b'
            }}
            title="Clear all stored leads"
          >
            <Trash2 size={12} />
            <span>Clear Leads</span>
          </button>
        </div>
      </div>
    </header>
  );
}
