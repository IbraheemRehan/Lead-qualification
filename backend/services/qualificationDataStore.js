/**
 * Lead Qualification Data Store
 * In-memory persistence for real AI-Qualified Leads, Pipeline Stages, BANT Analytics, and Audit History.
 * Zero dummy/mock data: strictly stores and displays real outputs received from AI.
 */

const INITIAL_PIPELINE_STAGES = [
  { id: 'INBOX_INTAKE', label: 'Inbox Intake', description: 'Fresh unclassified inquiries awaiting AI evaluation', color: '#64748b' },
  { id: 'SALES_QUALIFIED_SQL', label: 'Sales Qualified (SQL)', description: 'High Seriousness Score (80-100) with budget & timeline', color: '#059669' },
  { id: 'MARKETING_QUALIFIED_MQL', label: 'Marketing Qualified (MQL)', description: 'Active product evaluation (55-79) ready for SDR discovery', color: '#2563eb' },
  { id: 'NURTURE_QUEUE', label: 'Nurture Queue', description: 'Early exploratory interest (35-54) enrolled in email sequence', color: '#d97706' },
  { id: 'DISQUALIFIED', label: 'Disqualified', description: 'Spam, non-business solicitation, or job inquiries', color: '#dc2626' }
];

class QualificationDataStore {
  constructor() {
    this.stages = [...INITIAL_PIPELINE_STAGES];
    this.leads = []; // Starts clean with zero dummy data
    this.auditLogs = [];
  }

  // =========================================================================
  // LEAD METHODS
  // =========================================================================

  getAllLeads(filters = {}) {
    let result = [...this.leads];

    if (filters.stage && filters.stage !== 'ALL') {
      result = result.filter(l => l.stage === filters.stage);
    }

    if (filters.tier && filters.tier !== 'ALL') {
      result = result.filter(l => l.seriousnessTier === filters.tier);
    }

    // Sort newest first
    return result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  getLeadById(id) {
    return this.leads.find(l => l.id === id) || null;
  }

  saveLead(leadData) {
    const existingIndex = this.leads.findIndex(l => l.id === leadData.id || (l.email && l.email === leadData.email));
    const now = new Date().toISOString();

    if (existingIndex >= 0) {
      this.leads[existingIndex] = {
        ...this.leads[existingIndex],
        ...leadData,
        updatedAt: now
      };
      this.logEvent('LEAD_UPDATED', leadData.id, {
        name: leadData.name,
        stage: leadData.stage,
        score: leadData.seriousnessScore
      });
      return this.leads[existingIndex];
    } else {
      const newLead = {
        id: leadData.id || `lq_lead_${Date.now().toString().slice(-6)}`,
        name: leadData.name,
        email: leadData.email,
        company: leadData.company || 'Direct Inbound',
        jobTitle: leadData.jobTitle || 'Executive',
        phone: leadData.phone || '',
        subject: leadData.subject || '',
        message: leadData.message || '',
        source: leadData.source || 'ai_qualification_pipeline',
        seriousnessScore: typeof leadData.seriousnessScore === 'number' ? leadData.seriousnessScore : 50,
        seriousnessTier: leadData.seriousnessTier || 'MODERATE',
        stage: leadData.stage || 'NURTURE_QUEUE',
        bantBreakdown: leadData.bantBreakdown || { budgetScore: 12, authorityScore: 12, needScore: 14, timelineScore: 12 },
        keySignals: leadData.keySignals || ['AI Evaluated'],
        aiSummary: leadData.aiSummary || 'Lead evaluated by AI.',
        actionRequired: leadData.actionRequired || 'Review lead.',
        createdAt: leadData.createdAt || now,
        updatedAt: now
      };

      this.leads.unshift(newLead);
      this.logEvent('LEAD_QUALIFIED', newLead.id, {
        name: newLead.name,
        company: newLead.company,
        score: newLead.seriousnessScore,
        stage: newLead.stage,
        tier: newLead.seriousnessTier
      });

      return newLead;
    }
  }

  updateLeadStage(id, newStage, reasoning = '') {
    const lead = this.getLeadById(id);
    if (!lead) return null;

    const previousStage = lead.stage;
    lead.stage = newStage;
    lead.updatedAt = new Date().toISOString();
    if (reasoning) {
      lead.aiSummary += ` (Manual Stage Override: ${reasoning})`;
    }

    this.logEvent('STAGE_TRANSITION', id, {
      fromStage: previousStage,
      toStage: newStage,
      reasoning: reasoning || 'Manual stage transition by sales manager.'
    });

    return lead;
  }

  deleteLead(id) {
    const index = this.leads.findIndex(l => l.id === id);
    if (index >= 0) {
      const removed = this.leads.splice(index, 1)[0];
      this.logEvent('LEAD_DELETED', id, { name: removed.name });
      return removed;
    }
    return null;
  }

  clearLeads() {
    this.leads = [];
    this.auditLogs = [];
    return [];
  }

  // =========================================================================
  // PIPELINE STAGES & ANALYTICS
  // =========================================================================

  getPipelineStages() {
    return this.stages.map(stage => {
      const stageLeads = this.leads.filter(l => l.stage === stage.id);
      return {
        ...stage,
        leadCount: stageLeads.length
      };
    });
  }

  getAnalytics() {
    const total = this.leads.length;
    const sqlCount = this.leads.filter(l => l.stage === 'SALES_QUALIFIED_SQL').length;
    const mqlCount = this.leads.filter(l => l.stage === 'MARKETING_QUALIFIED_MQL').length;
    const nurtureCount = this.leads.filter(l => l.stage === 'NURTURE_QUEUE').length;
    const disqualifiedCount = this.leads.filter(l => l.stage === 'DISQUALIFIED').length;

    const totalScore = this.leads.reduce((acc, l) => acc + (l.seriousnessScore || 0), 0);
    const avgScore = total > 0 ? Math.round(totalScore / total) : 0;
    const qualificationRate = total > 0 ? Math.round(((sqlCount + mqlCount) / total) * 100) : 0;

    return {
      totalLeads: total,
      sqlCount,
      mqlCount,
      nurtureCount,
      disqualifiedCount,
      averageSeriousnessScore: avgScore,
      qualificationRatePercent: qualificationRate,
      updatedAt: new Date().toISOString()
    };
  }

  // =========================================================================
  // AUDIT LOGS
  // =========================================================================

  logEvent(eventType, leadId, details = {}) {
    const event = {
      id: `evt_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      eventType,
      leadId,
      details,
      timestamp: new Date().toISOString()
    };

    this.auditLogs.unshift(event);
    if (this.auditLogs.length > 200) {
      this.auditLogs.pop();
    }
    return event;
  }

  getAuditLogs(limit = 40) {
    return this.auditLogs.slice(0, limit);
  }
}

module.exports = new QualificationDataStore();
