import React from 'react';
import { X, Building2, User, Mail, Phone, Flame, Zap, Clock, ShieldX, CheckCircle2 } from 'lucide-react';

export default function LeadDetailDrawer({ lead, stages, onClose, onUpdateStage }) {
  if (!lead) return null;

  const getScoreColor = (score) => {
    if (score >= 80) return '#059669';
    if (score >= 55) return '#2563eb';
    if (score >= 35) return '#d97706';
    return '#dc2626';
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(15, 23, 42, 0.4)',
      zIndex: 100,
      display: 'flex',
      justifyContent: 'flex-end',
      backdropFilter: 'blur(2px)'
    }}>
      <div style={{
        width: '100%',
        maxWidth: '560px',
        background: '#ffffff',
        height: '100%',
        boxShadow: 'var(--shadow-lg)',
        display: 'flex',
        flexDirection: 'column',
        overflowY: 'auto'
      }}>
        {/* Drawer Header */}
        <div style={{
          padding: '20px 24px',
          borderBottom: '1px solid var(--border-subtle)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          position: 'sticky',
          top: 0,
          background: '#ffffff',
          zIndex: 10
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#0f172a' }}>
                {lead.name}
              </h3>
              <span className="badge" style={{
                background: `${getScoreColor(lead.seriousnessScore)}15`,
                color: getScoreColor(lead.seriousnessScore),
                border: `1px solid ${getScoreColor(lead.seriousnessScore)}30`,
                fontSize: '0.68rem'
              }}>
                {lead.seriousnessTier}
              </span>
            </div>
            <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
              {lead.company} • {lead.jobTitle || 'Executive Contact'}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Drawer Content */}
        <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px', flex: 1 }}>
          {/* Seriousness Score Hero */}
          <div className="card" style={{
            padding: '16px 18px',
            border: `1px solid ${getScoreColor(lead.seriousnessScore)}40`,
            background: '#ffffff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}>
            <div>
              <span style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                AI Seriousness Score
              </span>
              <div style={{ fontSize: '1.8rem', fontWeight: 800, color: getScoreColor(lead.seriousnessScore) }}>
                {lead.seriousnessScore} <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>/ 100</span>
              </div>
            </div>

            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: '4px' }}>
                Pipeline Stage:
              </div>
              <select
                value={lead.stage}
                onChange={(e) => onUpdateStage(lead.id, e.target.value)}
                style={{
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  padding: '5px 10px',
                  borderRadius: '6px',
                  border: '1px solid #cbd5e1',
                  background: '#f8fafc',
                  color: '#0f172a',
                  cursor: 'pointer'
                }}
              >
                {stages.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Contact Details Grid */}
          <div className="card" style={{ padding: '16px 18px' }}>
            <h4 style={{ fontSize: '0.8rem', fontWeight: 700, color: '#0f172a', marginBottom: '10px' }}>
              Contact Profile &amp; Metadata
            </h4>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '0.75rem' }}>
              <div>
                <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.68rem' }}>Email Address</span>
                <span style={{ fontWeight: 600, color: '#0f172a' }}>{lead.email}</span>
              </div>
              <div>
                <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.68rem' }}>Phone</span>
                <span style={{ fontWeight: 600, color: '#0f172a' }}>{lead.phone || 'Not provided'}</span>
              </div>
              <div>
                <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.68rem' }}>Organization</span>
                <span style={{ fontWeight: 600, color: '#0f172a' }}>{lead.company || 'Direct Inbound'}</span>
              </div>
              <div>
                <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.68rem' }}>Job Title / Role</span>
                <span style={{ fontWeight: 600, color: '#0f172a' }}>{lead.jobTitle || 'Executive'}</span>
              </div>
            </div>
          </div>

          {/* BANT Breakdown Dimensions */}
          {lead.bantBreakdown && (
            <div className="card" style={{ padding: '16px 18px' }}>
              <h4 style={{ fontSize: '0.8rem', fontWeight: 700, color: '#0f172a', marginBottom: '12px' }}>
                BANT Dimension Scoring Analysis:
              </h4>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {/* Budget */}
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', marginBottom: '3px' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Budget Alignment:</span>
                    <strong>{lead.bantBreakdown.budgetScore} / 25 pts</strong>
                  </div>
                  <div style={{ height: '5px', background: '#f1f5f9', borderRadius: '3px', overflow: 'hidden' }}>
                    <div style={{ width: `${(lead.bantBreakdown.budgetScore / 25) * 100}%`, height: '100%', background: '#059669' }} />
                  </div>
                </div>

                {/* Authority */}
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', marginBottom: '3px' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Decision Authority:</span>
                    <strong>{lead.bantBreakdown.authorityScore} / 25 pts</strong>
                  </div>
                  <div style={{ height: '5px', background: '#f1f5f9', borderRadius: '3px', overflow: 'hidden' }}>
                    <div style={{ width: `${(lead.bantBreakdown.authorityScore / 25) * 100}%`, height: '100%', background: '#2563eb' }} />
                  </div>
                </div>

                {/* Need */}
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', marginBottom: '3px' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Need &amp; Scale Urgency:</span>
                    <strong>{lead.bantBreakdown.needScore} / 25 pts</strong>
                  </div>
                  <div style={{ height: '5px', background: '#f1f5f9', borderRadius: '3px', overflow: 'hidden' }}>
                    <div style={{ width: `${(lead.bantBreakdown.needScore / 25) * 100}%`, height: '100%', background: '#d97706' }} />
                  </div>
                </div>

                {/* Timeline */}
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', marginBottom: '3px' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Timeline Readiness:</span>
                    <strong>{lead.bantBreakdown.timelineScore} / 25 pts</strong>
                  </div>
                  <div style={{ height: '5px', background: '#f1f5f9', borderRadius: '3px', overflow: 'hidden' }}>
                    <div style={{ width: `${(lead.bantBreakdown.timelineScore / 25) * 100}%`, height: '100%', background: '#8b5cf6' }} />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* AI Recommended Action & Summary */}
          <div className="card" style={{ padding: '16px 18px', background: '#f8fafc' }}>
            <h4 style={{ fontSize: '0.8rem', fontWeight: 700, color: '#0f172a', marginBottom: '6px' }}>
              Sales Next Steps:
            </h4>
            <p style={{ fontSize: '0.76rem', color: '#1e293b', lineHeight: '1.4', marginBottom: '10px' }}>
              {lead.actionRequired}
            </p>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', borderTop: '1px solid var(--border-subtle)', paddingTop: '8px' }}>
              <strong>AI Reasoning:</strong> {lead.aiSummary}
            </div>
          </div>

          {/* Key Buying Signals */}
          {lead.keySignals && lead.keySignals.length > 0 && (
            <div>
              <h4 style={{ fontSize: '0.8rem', fontWeight: 700, color: '#0f172a', marginBottom: '8px' }}>
                Extracted Buying Signals:
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {lead.keySignals.map((sig, idx) => (
                  <div key={idx} style={{
                    fontSize: '0.74rem',
                    color: '#065f46',
                    background: '#ecfdf5',
                    padding: '6px 10px',
                    borderRadius: '4px',
                    border: '1px solid #a7f3d0',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}>
                    <CheckCircle2 size={12} color="#059669" />
                    <span>{sig}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Full Inquiry Message Transcript */}
          <div className="card" style={{ padding: '16px 18px' }}>
            <h4 style={{ fontSize: '0.8rem', fontWeight: 700, color: '#0f172a', marginBottom: '8px' }}>
              Inbound Inquiry Message Scope:
            </h4>
            <div style={{
              fontSize: '0.76rem',
              color: '#334155',
              background: '#f8fafc',
              padding: '12px',
              borderRadius: '6px',
              border: '1px solid var(--border-subtle)',
              lineHeight: '1.5',
              whiteSpace: 'pre-wrap'
            }}>
              {lead.message}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
