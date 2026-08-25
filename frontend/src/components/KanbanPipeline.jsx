import React from 'react';
import { Building2, User, Flame, Zap, Clock, ShieldX } from 'lucide-react';

export default function KanbanPipeline({ leads, stages, onSelectLead, onUpdateStage }) {
  const getStageColor = (stageId) => {
    switch (stageId) {
      case 'SALES_QUALIFIED_SQL':
        return { border: '#a7f3d0', bg: '#ecfdf5', text: '#059669', badgeBg: '#d1fae5' };
      case 'MARKETING_QUALIFIED_MQL':
        return { border: '#bfdbfe', bg: '#eff6ff', text: '#2563eb', badgeBg: '#dbeafe' };
      case 'NURTURE_QUEUE':
        return { border: '#fde68a', bg: '#fffbeb', text: '#d97706', badgeBg: '#fef3c7' };
      case 'DISQUALIFIED':
        return { border: '#fecaca', bg: '#fef2f2', text: '#dc2626', badgeBg: '#fee2e2' };
      default:
        return { border: '#e2e8f0', bg: '#f8fafc', text: '#64748b', badgeBg: '#f1f5f9' };
    }
  };

  const getTierIcon = (score) => {
    if (score >= 80) return <Flame size={12} color="#059669" />;
    if (score >= 55) return <Zap size={12} color="#2563eb" />;
    if (score >= 35) return <Clock size={12} color="#d97706" />;
    return <ShieldX size={12} color="#dc2626" />;
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Top Description Bar */}
      <div className="card" style={{ padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: '1rem', fontWeight: 800, color: '#0f172a', marginBottom: '2px' }}>
            AI Lead Qualification Pipeline
          </h2>
          <p style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
            Evaluates inbound messages with AI to judge purchase seriousness and automatically routes leads to the appropriate stage.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <span className="badge" style={{ background: '#ecfdf5', color: '#059669', border: '1px solid #a7f3d0' }}>
            SQL Threshold: &ge; 80 pts
          </span>
          <span className="badge" style={{ background: '#eff6ff', color: '#2563eb', border: '1px solid #bfdbfe' }}>
            MQL Threshold: 55-79 pts
          </span>
        </div>
      </div>

      {/* Kanban Board Columns */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
        gap: '16px',
        alignItems: 'start'
      }}>
        {stages.map((stage) => {
          const stageLeads = leads.filter(l => l.stage === stage.id);
          const colors = getStageColor(stage.id);

          return (
            <div
              key={stage.id}
              style={{
                background: '#ffffff',
                border: `1px solid ${colors.border}`,
                borderRadius: '8px',
                display: 'flex',
                flexDirection: 'column',
                minHeight: '480px'
              }}
            >
              {/* Column Header */}
              <div style={{
                padding: '12px 14px',
                borderBottom: `1px solid ${colors.border}`,
                background: colors.bg,
                borderTopLeftRadius: '8px',
                borderTopRightRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}>
                <div>
                  <h3 style={{ fontSize: '0.82rem', fontWeight: 800, color: colors.text }}>
                    {stage.label}
                  </h3>
                  <p style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>
                    {stage.description}
                  </p>
                </div>
                <span style={{
                  fontSize: '0.74rem',
                  fontWeight: 800,
                  background: '#ffffff',
                  color: colors.text,
                  padding: '2px 8px',
                  borderRadius: '12px',
                  border: `1px solid ${colors.border}`
                }}>
                  {stageLeads.length}
                </span>
              </div>

              {/* Column Cards Container */}
              <div style={{ padding: '12px', display: 'flex', flexDirection: 'column', gap: '10px', flex: 1 }}>
                {stageLeads.length === 0 ? (
                  <div style={{
                    padding: '30px 10px',
                    textAlign: 'center',
                    color: 'var(--text-muted)',
                    fontSize: '0.74rem',
                    border: '1px dashed #e2e8f0',
                    borderRadius: '6px'
                  }}>
                    No leads in this stage
                  </div>
                ) : (
                  stageLeads.map((lead) => (
                    <div
                      key={lead.id}
                      className="card"
                      style={{
                        padding: '12px 14px',
                        cursor: 'pointer',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '8px',
                        boxShadow: '0 1px 2px rgba(0,0,0,0.04)'
                      }}
                      onClick={() => onSelectLead(lead)}
                    >
                      {/* Top Card Info: Name & Seriousness Score */}
                      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                        <div>
                          <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#0f172a' }}>
                            {lead.name}
                          </div>
                          <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <Building2 size={11} color="#64748b" />
                            <span>{lead.company || 'Direct Inbound'}</span>
                          </div>
                        </div>

                        {/* Seriousness Score Pill */}
                        <div style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px',
                          background: colors.badgeBg,
                          color: colors.text,
                          padding: '3px 6px',
                          borderRadius: '4px',
                          fontSize: '0.7rem',
                          fontWeight: 800
                        }}>
                          {getTierIcon(lead.seriousnessScore)}
                          <span>{lead.seriousnessScore} pts</span>
                        </div>
                      </div>

                      {/* Job Title / Role */}
                      <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <User size={11} color="#94a3b8" />
                        <span>{lead.jobTitle || 'Executive Contact'}</span>
                      </div>

                      {/* Snippet / Inquiry Scope */}
                      <div style={{
                        fontSize: '0.7rem',
                        color: 'var(--text-secondary)',
                        background: '#f8fafc',
                        padding: '6px 8px',
                        borderRadius: '4px',
                        border: '1px solid #f1f5f9',
                        lineHeight: '1.3',
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden'
                      }}>
                        {lead.message}
                      </div>

                      {/* BANT Breakdown Quick Mini Bar */}
                      {lead.bantBreakdown && (
                        <div style={{ display: 'flex', gap: '3px', fontSize: '0.62rem', fontWeight: 600, color: 'var(--text-muted)' }}>
                          <span title="Budget Score">B: {lead.bantBreakdown.budgetScore}</span>
                          <span>•</span>
                          <span title="Authority Score">A: {lead.bantBreakdown.authorityScore}</span>
                          <span>•</span>
                          <span title="Need Score">N: {lead.bantBreakdown.needScore}</span>
                          <span>•</span>
                          <span title="Timeline Score">T: {lead.bantBreakdown.timelineScore}</span>
                        </div>
                      )}

                      {/* Bottom Footer: Stage Override */}
                      <div style={{
                        paddingTop: '6px',
                        borderTop: '1px solid #f1f5f9',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'flex-end'
                      }}>
                        {/* Quick Stage Move Dropdown */}
                        <select
                          value={lead.stage}
                          onChange={(e) => {
                            e.stopPropagation();
                            onUpdateStage(lead.id, e.target.value);
                          }}
                          onClick={(e) => e.stopPropagation()}
                          style={{
                            fontSize: '0.68rem',
                            fontWeight: 600,
                            padding: '2px 6px',
                            borderRadius: '4px',
                            border: '1px solid #e2e8f0',
                            background: '#ffffff',
                            color: 'var(--text-secondary)',
                            cursor: 'pointer'
                          }}
                        >
                          {stages.map((s) => (
                            <option key={s.id} value={s.id}>
                              Move: {s.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
