import React, { useState } from 'react';
import { Search, Trash2, Eye, Building2, User, Flame, Zap, Clock, ShieldX } from 'lucide-react';

export default function LeadTable({ leads, stages, onSelectLead, onDeleteLead, onUpdateStage }) {
  const [search, setSearch] = useState('');
  const [stageFilter, setStageFilter] = useState('ALL');

  const filteredLeads = leads.filter(lead => {
    const matchesSearch =
      lead.name.toLowerCase().includes(search.toLowerCase()) ||
      (lead.company || '').toLowerCase().includes(search.toLowerCase()) ||
      lead.email.toLowerCase().includes(search.toLowerCase()) ||
      (lead.jobTitle || '').toLowerCase().includes(search.toLowerCase());

    const matchesStage = stageFilter === 'ALL' || lead.stage === stageFilter;
    return matchesSearch && matchesStage;
  });

  const getStageBadge = (stage) => {
    switch (stage) {
      case 'SALES_QUALIFIED_SQL':
        return <span className="badge badge-sql">SQL (Sales Qualified)</span>;
      case 'MARKETING_QUALIFIED_MQL':
        return <span className="badge badge-mql">MQL (Marketing)</span>;
      case 'NURTURE_QUEUE':
        return <span className="badge badge-nurture">Nurture Queue</span>;
      case 'DISQUALIFIED':
        return <span className="badge badge-disqualified">Disqualified</span>;
      default:
        return <span className="badge" style={{ background: '#f1f5f9', color: '#64748b' }}>Inbox Intake</span>;
    }
  };

  const getTierIcon = (score) => {
    if (score >= 80) return <Flame size={12} color="#059669" />;
    if (score >= 55) return <Zap size={12} color="#2563eb" />;
    if (score >= 35) return <Clock size={12} color="#d97706" />;
    return <ShieldX size={12} color="#dc2626" />;
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* Search & Filter Header */}
      <div className="card" style={{ padding: '14px 18px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1, minWidth: '240px' }}>
          <Search size={16} color="#94a3b8" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search leads by contact name, company, email, or role..."
            className="input-field"
            style={{ border: 'none', padding: '4px 0', background: 'transparent' }}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontSize: '0.74rem', fontWeight: 600, color: 'var(--text-muted)' }}>
            Filter Stage:
          </span>
          <select
            value={stageFilter}
            onChange={(e) => setStageFilter(e.target.value)}
            className="input-field select-field"
            style={{ width: '200px', fontSize: '0.74rem' }}
          >
            <option value="ALL">All Qualification Stages ({leads.length})</option>
            {stages.map(s => (
              <option key={s.id} value={s.id}>{s.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Table Card */}
      <div className="card" style={{ overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.78rem' }}>
          <thead>
            <tr style={{ background: '#f8fafc', borderBottom: '1px solid var(--border-subtle)', textAlign: 'left' }}>
              <th style={{ padding: '10px 16px', fontWeight: 700, color: '#475569' }}>Contact &amp; Organization</th>
              <th style={{ padding: '10px 16px', fontWeight: 700, color: '#475569' }}>AI Seriousness</th>
              <th style={{ padding: '10px 16px', fontWeight: 700, color: '#475569' }}>Qualification Stage</th>
              <th style={{ padding: '10px 16px', fontWeight: 700, color: '#475569' }}>BANT Breakdown</th>
              <th style={{ padding: '10px 16px', fontWeight: 700, color: '#475569' }}>Timestamp</th>
              <th style={{ padding: '10px 16px', fontWeight: 700, color: '#475569', textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredLeads.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ padding: '36px', textAlign: 'center', color: 'var(--text-muted)' }}>
                  No qualified leads found.
                </td>
              </tr>
            ) : (
              filteredLeads.map((lead) => (
                <tr
                  key={lead.id}
                  style={{ borderBottom: '1px solid var(--border-subtle)', transition: 'background 0.1s ease' }}
                  onMouseEnter={(e) => e.currentTarget.style.background = '#f8fafc'}
                  onMouseLeave={(e) => e.currentTarget.style.background = '#ffffff'}
                >
                  {/* Contact Info */}
                  <td style={{ padding: '12px 16px' }}>
                    <div style={{ fontWeight: 700, color: '#0f172a' }}>{lead.name}</div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>{lead.email}</div>
                    <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                      {lead.company} • {lead.jobTitle || 'Executive'}
                    </div>
                  </td>

                  {/* Seriousness Score */}
                  <td style={{ padding: '12px 16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      {getTierIcon(lead.seriousnessScore)}
                      <span style={{ fontWeight: 800, fontSize: '0.86rem', color: '#0f172a' }}>
                        {lead.seriousnessScore}
                      </span>
                      <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>/100</span>
                    </div>
                    <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                      {lead.seriousnessTier}
                    </div>
                  </td>

                  {/* Stage Badge & Quick Selector */}
                  <td style={{ padding: '12px 16px' }}>
                    <div>{getStageBadge(lead.stage)}</div>
                    <div style={{ marginTop: '4px' }}>
                      <select
                        value={lead.stage}
                        onChange={(e) => onUpdateStage(lead.id, e.target.value)}
                        style={{
                          fontSize: '0.68rem',
                          padding: '2px 6px',
                          borderRadius: '4px',
                          border: '1px solid #e2e8f0',
                          background: '#ffffff',
                          color: 'var(--text-secondary)'
                        }}
                      >
                        {stages.map(s => (
                          <option key={s.id} value={s.id}>Move: {s.label}</option>
                        ))}
                      </select>
                    </div>
                  </td>

                  {/* BANT Breakdown */}
                  <td style={{ padding: '12px 16px' }}>
                    {lead.bantBreakdown ? (
                      <div style={{ fontSize: '0.7rem', color: '#334155' }}>
                        <div><strong>B:</strong> {lead.bantBreakdown.budgetScore} | <strong>A:</strong> {lead.bantBreakdown.authorityScore} | <strong>N:</strong> {lead.bantBreakdown.needScore} | <strong>T:</strong> {lead.bantBreakdown.timelineScore}</div>
                        <div style={{ fontSize: '0.66rem', color: 'var(--text-muted)', marginTop: '2px', maxWidth: '240px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {lead.aiSummary}
                        </div>
                      </div>
                    ) : (
                      <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>Standard Evaluation</span>
                    )}
                  </td>

                  {/* Created At */}
                  <td style={{ padding: '12px 16px', color: 'var(--text-muted)', fontSize: '0.72rem' }}>
                    {new Date(lead.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </td>

                  {/* Action Buttons */}
                  <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '6px' }}>
                      <button
                        type="button"
                        onClick={() => onSelectLead(lead)}
                        className="btn btn-secondary btn-sm"
                        style={{ padding: '4px 8px', fontSize: '0.72rem' }}
                        title="View AI BANT evaluation dossier"
                      >
                        <Eye size={12} />
                        <span>Inspect</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteLead(lead.id)}
                        className="btn btn-secondary btn-sm"
                        style={{ padding: '4px 8px', color: '#dc2626', borderColor: '#fecaca' }}
                        title="Delete lead record"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
