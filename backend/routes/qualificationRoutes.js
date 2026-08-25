/**
 * Lead Qualification API Routes
 * Purely focused on AI Seriousness & BANT scoring, stage routing, and pipeline persistence.
 * Zero dummy data: processes only real lead inquiries and real AI evaluations.
 */

const express = require('express');
const router = express.Router();
const dataStore = require('../services/qualificationDataStore');
const aiEngine = require('../services/aiQualificationEngine');

// Helper to sanitize incoming string values
function sanitizeStr(val, fallback = '') {
  if (!val) return fallback;
  let str = String(val).trim();
  str = str.replace(/^[=`'"\s]+|[=`'"\s]+$/g, '');
  if (str.startsWith('{{') || str.startsWith('$(') || str === '=' || str === '') {
    return fallback;
  }
  return str || fallback;
}

// =========================================================================
// 1. GET ALL LEADS & PIPELINE VIEW
// =========================================================================
router.get('/leads', (req, res) => {
  const { stage, tier } = req.query;
  const leads = dataStore.getAllLeads({ stage, tier });
  return res.json({
    success: true,
    count: leads.length,
    data: leads
  });
});

// =========================================================================
// 2. GET LEAD BY ID
// =========================================================================
router.get('/leads/:id', (req, res) => {
  const lead = dataStore.getLeadById(req.params.id);
  if (!lead) {
    return res.status(404).json({ success: false, error: { message: 'Lead not found.' } });
  }
  return res.json({ success: true, data: lead });
});

// =========================================================================
// 3. INGEST & QUALIFY LEAD (From n8n Webhook / Web Form / Direct Intake)
// =========================================================================
router.post('/leads/qualify', async (req, res, next) => {
  try {
    let { name, email, company, jobTitle, phone, subject, message, source, seriousnessScore, seriousnessTier, stage, bantBreakdown, keySignals, aiSummary, actionRequired } = req.body;

    name = sanitizeStr(name, 'Inbound Prospect');
    email = sanitizeStr(email, '');
    company = sanitizeStr(company, 'Enterprise Prospect');
    jobTitle = sanitizeStr(jobTitle, 'Executive');
    phone = sanitizeStr(phone, '');
    subject = sanitizeStr(subject, 'Sales Inquiry');
    message = sanitizeStr(message, 'Inquiry received via qualification intake.');
    source = sanitizeStr(source, 'n8n_qualification_pipeline');

    if (!name || !email) {
      return res.status(400).json({
        success: false,
        error: { message: 'Fields "name" and "email" are required for qualification intake.' }
      });
    }

    // If pre-scored by n8n AI
    let finalScore = typeof seriousnessScore === 'number' ? seriousnessScore : parseInt(seriousnessScore, 10);
    let finalTier = seriousnessTier;
    let finalStage = stage;
    let finalBant = bantBreakdown;
    let finalSignals = keySignals;
    let finalSummary = aiSummary;
    let finalAction = actionRequired;

    // If not pre-scored, run local AI BANT Engine
    if (isNaN(finalScore) || !finalStage) {
      const aiEval = aiEngine.evaluate({
        name,
        email,
        company,
        jobTitle,
        subject,
        message
      });

      finalScore = aiEval.seriousnessScore;
      finalTier = aiEval.seriousnessTier;
      finalStage = aiEval.assignedStage;
      finalBant = aiEval.bantBreakdown;
      finalSignals = aiEval.keySignals;
      finalSummary = aiEval.aiSummary;
      finalAction = aiEval.actionRequired;
    }

    const leadId = `lq_lead_${Date.now().toString().slice(-6)}`;
    const now = new Date().toISOString();

    const newLead = {
      id: leadId,
      name,
      email: email.toLowerCase().trim(),
      company,
      jobTitle,
      phone,
      subject,
      message,
      source,
      seriousnessScore: finalScore,
      seriousnessTier: finalTier,
      stage: finalStage,
      bantBreakdown: finalBant,
      keySignals: finalSignals,
      aiSummary: finalSummary,
      actionRequired: finalAction,
      createdAt: now,
      updatedAt: now
    };

    const savedLead = dataStore.saveLead(newLead);

    return res.status(201).json({
      success: true,
      message: `Lead qualified! Scored ${finalScore}/100 and routed to ${finalStage.replace(/_/g, ' ')}.`,
      data: {
        lead: savedLead,
        aiEvaluation: {
          seriousnessScore: finalScore,
          seriousnessTier: finalTier,
          assignedStage: finalStage,
          bantBreakdown: finalBant,
          keySignals: finalSignals,
          aiSummary: finalSummary,
          actionRequired: finalAction
        }
      }
    });
  } catch (err) {
    next(err);
  }
});

// =========================================================================
// 4. LIVE INTERACTIVE MESSAGE ANALYZER (AI Preview Sandbox)
// =========================================================================
router.post('/leads/analyze-message', (req, res, next) => {
  try {
    const { name, email, company, jobTitle, subject, message } = req.body;

    if (!message) {
      return res.status(400).json({
        success: false,
        error: { message: 'Inquiry message is required to analyze intent.' }
      });
    }

    const analysis = aiEngine.evaluate({
      name: name || 'Prospective Lead',
      email: email || 'prospect@company.com',
      company: company || 'Enterprise Corp',
      jobTitle: jobTitle || 'Executive',
      subject: subject || 'Product Inquiry',
      message
    });

    return res.json({
      success: true,
      data: analysis
    });
  } catch (err) {
    next(err);
  }
});

// =========================================================================
// 5. UPDATE LEAD STAGE (Manual Move or Drag & Drop)
// =========================================================================
router.patch('/leads/:id/stage', async (req, res, next) => {
  try {
    const { stage, reasoning } = req.body;
    if (!stage) {
      return res.status(400).json({ success: false, error: { message: 'Field "stage" is required.' } });
    }

    const updated = dataStore.updateLeadStage(req.params.id, stage, reasoning);
    if (!updated) {
      return res.status(404).json({ success: false, error: { message: 'Lead not found.' } });
    }

    return res.json({
      success: true,
      message: `Lead stage updated to ${stage}.`,
      data: updated
    });
  } catch (err) {
    next(err);
  }
});

// =========================================================================
// 6. DELETE LEAD
// =========================================================================
router.delete('/leads/:id', (req, res) => {
  const deleted = dataStore.deleteLead(req.params.id);
  if (!deleted) {
    return res.status(404).json({ success: false, error: { message: 'Lead not found.' } });
  }
  return res.json({ success: true, message: 'Lead deleted.', data: deleted });
});

// =========================================================================
// 7. PIPELINE STAGES & DASHBOARD METRICS
// =========================================================================
router.get('/stages', (req, res) => {
  return res.json({ success: true, data: dataStore.getPipelineStages() });
});

router.get('/analytics/dashboard', (req, res) => {
  return res.json({ success: true, data: dataStore.getAnalytics() });
});

router.get('/audit/events', (req, res) => {
  const limit = parseInt(req.query.limit, 10) || 40;
  return res.json({ success: true, data: dataStore.getAuditLogs(limit) });
});

router.post('/leads/clear', (req, res) => {
  dataStore.clearLeads();
  return res.json({ success: true, message: 'Lead dataset cleared.' });
});

// =========================================================================
// 8. DISPATCH LEAD TO n8n CLOUD WEBHOOK (lead-intake)
// =========================================================================
router.post('/leads/dispatch-to-n8n', async (req, res, next) => {
  try {
    const n8nUrl = process.env.N8N_WEBHOOK_URL || 'https://muhammadibraheem12300000.app.n8n.cloud/webhook-test/lead-intake';
    const payload = req.body;

    const https = require('https');
    const urlObj = new URL(n8nUrl);

    const postData = JSON.stringify(payload);

    const n8nReq = https.request({
      hostname: urlObj.hostname,
      port: 443,
      path: urlObj.pathname + urlObj.search,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
      }
    }, (n8nRes) => {
      let data = '';
      n8nRes.on('data', chunk => data += chunk);
      n8nRes.on('end', () => {
        dataStore.logEvent('DISPATCHED_TO_N8N_CLOUD', null, {
          url: n8nUrl,
          leadName: payload.name,
          email: payload.email,
          httpStatus: n8nRes.statusCode
        });

        return res.json({
          success: true,
          message: `Inquiry successfully dispatched to n8n Cloud Webhook (${n8nUrl}) with HTTP ${n8nRes.statusCode}.`,
          n8nResponse: data,
          lead: payload
        });
      });
    });

    n8nReq.on('error', (e) => {
      return res.status(500).json({
        success: false,
        error: { message: `Failed to connect to n8n Cloud webhook: ${e.message}` }
      });
    });

    n8nReq.write(postData);
    n8nReq.end();
  } catch (err) {
    next(err);
  }
});

module.exports = router;
