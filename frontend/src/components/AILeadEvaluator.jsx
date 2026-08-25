import React, { useState } from 'react';
import { Sparkles, Play, Send, ShieldCheck, CheckCircle2, Flame, Zap, Clock, ShieldX, RefreshCw, Layers } from 'lucide-react';
import { api } from '../services/api';

export default function AILeadEvaluator({ onLeadIngested, addToast }) {
  const [formData, setFormData] = useState({
    name: 'Harrison Wells',
    email: 'wells@star-labs.org',
    company: 'S.T.A.R. Labs',
    jobTitle: 'Chief Technology Officer',
    phone: '+1 (555) 992-1100',
    subject: 'Urgent: Enterprise Lead Routing & HubSpot Integration',
    message: 'We are evaluating AI lead qualification platforms to replace our manual SDR triage. We have approved budget for Q3 procurement and need a live walkthrough with our revenue operations team this week for 60 sales reps.'
  });

  const [analyzing, setAnalyzing] = useState(false);
  const [ingesting, setIngesting] = useState(false);
  const [liveEvaluation, setLiveEvaluation] = useState(null);

  const presets = [
    {
      id: 'sql_enterprise',
      label: 'High-Intent SQL (Enterprise VP)',
      name: 'Victoria Chase',
      email: 'victoria@vanguard-logistics.com',
      company: 'Vanguard Global Logistics',
      jobTitle: 'VP of Revenue Operations',
      phone: '+1 (555) 304-9921',
      subject: 'Urgent Enterprise SLA & Pipeline Routing Migration',
      message: 'We are looking to replace our current legacy CRM routing with automated AI qualification for our 120 global account executives. We have budget approved for Q3 deployment. Need a live demo and proposal this week.'
    },
    {
      id: 'mql_sdr',
      label: 'MQL Commercial Trial (Director)',
      name: 'Marcus Vance',
      email: 'm.vance@solaris-cloud.io',
      company: 'Solaris Cloud Infrastructure',
      jobTitle: 'Director of Business Development',
      phone: '+1 (555) 782-1044',
      subject: 'Pricing inquiry for 25 SDR seats trial',
      message: 'Hello team, we are currently testing your automated lead routing. What are the tier limits for 25 SDR seats and can we test HubSpot webhook sync during our trial?'
    },
    {
      id: 'nurture_academic',
      label: 'Nurture Inquiry (General)',
      name: 'Arthur Pendelton',
      email: 'pendelton@camelot-academy.edu',
      company: 'Camelot Higher Education',
      jobTitle: 'Academic Coordinator',
      phone: '+1 (555) 441-2090',
      subject: 'General inquiry regarding workflow automation whitepapers',
      message: 'Hi, I saw your case studies on automated routing. Could you please send product brochures and education discounts for general review later this semester?'
    },
    {
      id: 'spam_disqualified',
      label: 'Disqualified Pitch (SEO/Spam)',
      name: 'Crypto Rank Boosters',
      email: 'outreach@rank-boosters-global.xyz',
      company: 'Rank Boosters Agency',
      jobTitle: 'Marketing Intern',
      phone: '+1 (555) 001-9922',
      subject: 'Guest Posting & SEO Link Exchange Proposal',
      message: 'Hey webmaster! We can boost your website rankings on Google with high DA backlinks and sponsored guest posts for only $200. Let us know if interested.'
    }
  ];

  const handleAnalyze = async () => {
    setAnalyzing(true);
    try {
      const res = await api.analyzeMessage(formData);
      setLiveEvaluation(res.data);
    } catch (err) {
      addToast({ type: 'error', title: 'Analysis Error', message: err.message });
    } finally {
      setAnalyzing(false);
    }
  };

  const handleQualifyAndRoute = async () => {
    setIngesting(true);
    try {
      const res = await api.qualifyLead(formData);
      addToast({
        type: 'success',
        title: 'Lead Qualified & Synced',
        message: `${res.data.lead.name} scored ${res.data.lead.seriousnessScore}/100 and routed to ${res.data.lead.stage.replace(/_/g, ' ')}.`
      });

      if (onLeadIngested) {
        onLeadIngested(res.data.lead);
      }

      setLiveEvaluation(res.data.aiEvaluation);
    } catch (err) {
      addToast({ type: 'error', title: 'Intake Error', message: err.message });
    } finally {
      setIngesting(false);
    }
  };

  const [dispatchingN8n, setDispatchingN8n] = useState(false);

  const handleDispatchToN8n = async () => {
    if (!formData.name || !formData.email) {
      addToast({ type: 'error', title: 'Missing Fields', message: 'Name and email are required.' });
      return;
    }
    setDispatchingN8n(true);
    try {
      const res = await api.dispatchToN8n(formData);
      addToast({
        type: 'success',
        title: 'Dispatched to n8n Cloud Webhook',
        message: res.message
      });
    } catch (err) {
      addToast({
        type: 'error',
        title: 'n8n Dispatch Error',
        message: err.message
      });
    } finally {
      setDispatchingN8n(false);
    }
  };

  const getScoreColor = (score) => {
    if (score >= 80) return '#059669';
    if (score >= 55) return '#2563eb';
    if (score >= 35) return '#d97706';
    return '#dc2626';
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '1200px', margin: '0 auto' }}>
      {/* Banner */}
      <div className="card" style={{ padding: '18px 22px' }}>
        <h2 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#0f172a', marginBottom: '4px' }}>
          Interactive AI Seriousness &amp; BANT Evaluator
        </h2>
        <p style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
          Test raw prospect messages to observe how the AI evaluates Budget, Authority, Need, and Timeline, computes the Seriousness Score (0-100), and routes to the appropriate HubSpot &amp; Slack pipeline stage.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 0.9fr', gap: '20px', alignItems: 'start' }}>
        {/* Left Column: Form & Scenarios */}
        <div className="card" style={{ padding: '22px' }}>
          {/* Quick Scenario Buttons */}
          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '6px' }}>
              Load Real-World Scenario Presets:
            </label>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {presets.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setFormData(p);
                    setLiveEvaluation(null);
                  }}
                  className="btn btn-secondary btn-sm"
                  style={{ fontSize: '0.72rem' }}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Form Fields */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.74rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '4px' }}>
                  Contact Name <span style={{ color: '#dc2626' }}>*</span>
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  className="input-field"
                  placeholder="e.g. Harrison Wells"
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.74rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '4px' }}>
                  Work Email <span style={{ color: '#dc2626' }}>*</span>
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                  className="input-field"
                  placeholder="e.g. wells@star-labs.org"
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.74rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '4px' }}>
                  Company Name
                </label>
                <input
                  type="text"
                  value={formData.company}
                  onChange={(e) => setFormData(prev => ({ ...prev, company: e.target.value }))}
                  className="input-field"
                  placeholder="e.g. S.T.A.R. Labs"
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.74rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '4px' }}>
                  Job Title / Authority Role
                </label>
                <input
                  type="text"
                  value={formData.jobTitle}
                  onChange={(e) => setFormData(prev => ({ ...prev, jobTitle: e.target.value }))}
                  className="input-field"
                  placeholder="e.g. Chief Technology Officer"
                />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.74rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '4px' }}>
                Inquiry Subject
              </label>
              <input
                type="text"
                value={formData.subject}
                onChange={(e) => setFormData(prev => ({ ...prev, subject: e.target.value }))}
                className="input-field"
                placeholder="Subject of inquiry..."
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.74rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '4px' }}>
                Prospect Inquiry Message Scope <span style={{ color: '#dc2626' }}>*</span>
              </label>
              <textarea
                value={formData.message}
                onChange={(e) => setFormData(prev => ({ ...prev, message: e.target.value }))}
                rows={3}
                className="input-field"
                style={{ resize: 'vertical' }}
                placeholder="Enter details on team size, budget, urgency, and requirements..."
              />
            </div>

            {/* Action Buttons */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginTop: '6px' }}>
              <button
                type="button"
                onClick={handleAnalyze}
                disabled={analyzing}
                className="btn btn-secondary"
                style={{ width: '100%' }}
              >
                {analyzing ? <RefreshCw size={13} className="spin-animation" /> : <Sparkles size={13} />}
                <span>Live AI Preview</span>
              </button>

              <button
                type="button"
                onClick={handleQualifyAndRoute}
                disabled={ingesting}
                className="btn btn-primary"
                style={{ width: '100%' }}
              >
                {ingesting ? <RefreshCw size={13} className="spin-animation" /> : <Play size={13} />}
                <span>Qualify &amp; Route Stage</span>
              </button>
            </div>

            {/* Direct n8n Cloud Webhook Trigger */}
            <div style={{ marginTop: '4px' }}>
              <button
                type="button"
                onClick={handleDispatchToN8n}
                disabled={dispatchingN8n}
                className="btn btn-accent"
                style={{ width: '100%', fontSize: '0.78rem', padding: '8px 14px' }}
                title="Sends this lead payload directly to https://muhammadibraheem12300000.app.n8n.cloud/webhook-test/lead-intake"
              >
                {dispatchingN8n ? <RefreshCw size={13} className="spin-animation" /> : <Send size={13} />}
                <span>Send to n8n Cloud Webhook (lead-intake)</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: AI Scoring Gauge & BANT Breakdown */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {liveEvaluation ? (
            <div className="card" style={{ padding: '22px', border: `1px solid ${getScoreColor(liveEvaluation.seriousnessScore)}40` }}>
              {/* Score Header */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                <div>
                  <span style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                    AI Seriousness Score
                  </span>
                  <div style={{ fontSize: '1.8rem', fontWeight: 800, color: getScoreColor(liveEvaluation.seriousnessScore), lineHeight: '1.1' }}>
                    {liveEvaluation.seriousnessScore} <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>/ 100</span>
                  </div>
                </div>

                <div style={{
                  background: `${getScoreColor(liveEvaluation.seriousnessScore)}15`,
                  color: getScoreColor(liveEvaluation.seriousnessScore),
                  border: `1px solid ${getScoreColor(liveEvaluation.seriousnessScore)}30`,
                  padding: '6px 12px',
                  borderRadius: '6px',
                  fontWeight: 800,
                  fontSize: '0.8rem'
                }}>
                  {liveEvaluation.assignedStage.replace(/_/g, ' ')}
                </div>
              </div>

              {/* BANT Breakdown Dimensions */}
              <div style={{ marginBottom: '16px' }}>
                <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#0f172a', marginBottom: '8px' }}>
                  BANT Qualification Breakdown:
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {/* Budget */}
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--text-secondary)', marginBottom: '2px' }}>
                      <span>Budget Dimension:</span>
                      <strong>{liveEvaluation.bantBreakdown.budgetScore} / 25 pts</strong>
                    </div>
                    <div style={{ height: '6px', background: '#f1f5f9', borderRadius: '3px', overflow: 'hidden' }}>
                      <div style={{ width: `${(liveEvaluation.bantBreakdown.budgetScore / 25) * 100}%`, height: '100%', background: '#059669' }} />
                    </div>
                  </div>

                  {/* Authority */}
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--text-secondary)', marginBottom: '2px' }}>
                      <span>Authority (Role / Title):</span>
                      <strong>{liveEvaluation.bantBreakdown.authorityScore} / 25 pts</strong>
                    </div>
                    <div style={{ height: '6px', background: '#f1f5f9', borderRadius: '3px', overflow: 'hidden' }}>
                      <div style={{ width: `${(liveEvaluation.bantBreakdown.authorityScore / 25) * 100}%`, height: '100%', background: '#2563eb' }} />
                    </div>
                  </div>

                  {/* Need */}
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--text-secondary)', marginBottom: '2px' }}>
                      <span>Need &amp; Problem Urgency:</span>
                      <strong>{liveEvaluation.bantBreakdown.needScore} / 25 pts</strong>
                    </div>
                    <div style={{ height: '6px', background: '#f1f5f9', borderRadius: '3px', overflow: 'hidden' }}>
                      <div style={{ width: `${(liveEvaluation.bantBreakdown.needScore / 25) * 100}%`, height: '100%', background: '#d97706' }} />
                    </div>
                  </div>

                  {/* Timeline */}
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--text-secondary)', marginBottom: '2px' }}>
                      <span>Timeline Readiness:</span>
                      <strong>{liveEvaluation.bantBreakdown.timelineScore} / 25 pts</strong>
                    </div>
                    <div style={{ height: '6px', background: '#f1f5f9', borderRadius: '3px', overflow: 'hidden' }}>
                      <div style={{ width: `${(liveEvaluation.bantBreakdown.timelineScore / 25) * 100}%`, height: '100%', background: '#8b5cf6' }} />
                    </div>
                  </div>
                </div>
              </div>

              {/* Recommended Sales Action */}
              <div style={{
                background: '#f8fafc',
                border: '1px solid var(--border-subtle)',
                borderRadius: '6px',
                padding: '10px 12px',
                fontSize: '0.74rem',
                color: 'var(--text-secondary)',
                lineHeight: '1.4',
                marginBottom: '12px'
              }}>
                <div style={{ fontWeight: 700, color: '#0f172a', marginBottom: '2px' }}>
                  Recommended Action:
                </div>
                {liveEvaluation.actionRequired}
              </div>

              {/* AI Summary */}
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', lineHeight: '1.4' }}>
                <strong>AI Reasoning:</strong> {liveEvaluation.aiSummary}
              </div>
            </div>
          ) : (
            <div className="card" style={{ padding: '30px', textAlign: 'center', color: 'var(--text-muted)' }}>
              <Sparkles size={28} color="#94a3b8" style={{ margin: '0 auto 10px auto' }} />
              <h4 style={{ fontSize: '0.88rem', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                AI Evaluator Ready
              </h4>
              <p style={{ fontSize: '0.74rem', lineHeight: '1.4' }}>
                Click <strong>Live AI Preview</strong> to inspect real-time BANT scoring, or <strong>Qualify &amp; Route Stage</strong> to automatically route the lead into your active pipeline.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
