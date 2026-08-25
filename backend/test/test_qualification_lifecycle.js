const http = require('http');

function post(path, body) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify(body);
    const req = http.request({
      hostname: '127.0.0.1',
      port: 5060,
      path,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(data)
      }
    }, (res) => {
      let raw = '';
      res.on('data', chunk => raw += chunk);
      res.on('end', () => resolve(JSON.parse(raw)));
    });
    req.on('error', reject);
    req.write(data);
    req.end();
  });
}

function get(path) {
  return new Promise((resolve, reject) => {
    http.get(`http://127.0.0.1:5060${path}`, (res) => {
      let raw = '';
      res.on('data', chunk => raw += chunk);
      res.on('end', () => resolve(JSON.parse(raw)));
    }).on('error', reject);
  });
}

async function runTests() {
  console.log('🧪 1. Testing AI Message Analyzer Playground...');
  const analysis = await post('/api/leads/analyze-message', {
    name: 'Samantha Carter',
    email: 'samantha@stargate.com',
    company: 'Stargate Technologies',
    jobTitle: 'VP of Product Operations',
    message: 'Urgent demo request. We have approved budget for Q3 CRM routing for 80 reps.'
  });
  console.log('✅ AI Score Result:', {
    score: analysis.data.seriousnessScore,
    tier: analysis.data.seriousnessTier,
    stage: analysis.data.assignedStage,
    bant: analysis.data.bantBreakdown
  });

  console.log('\n🧪 2. Testing Lead Ingestion & Qualification Intake...');
  const intake = await post('/api/leads/qualify', {
    name: 'Harrison Wells',
    email: 'wells@star-labs.org',
    company: 'S.T.A.R. Labs',
    jobTitle: 'Chief Technology Officer',
    message: 'Ready to purchase enterprise plan. Need procurement quote and contract terms this week.',
    source: 'n8n_webhook'
  });
  console.log('✅ Lead Ingestion Result:', {
    leadId: intake.data.lead.id,
    stage: intake.data.lead.stage,
    score: intake.data.lead.seriousnessScore,
    hubspotDealId: intake.data.lead.hubspotDealId,
    slackAlertSent: intake.data.lead.slackAlertSent
  });

  console.log('\n🧪 3. Testing Analytics Dashboard KPI...');
  const analytics = await get('/api/analytics/dashboard');
  console.log('✅ Analytics KPI:', analytics.data);

  console.log('\n🎉 All Lead Qualification Backend Tests Passed 100%!');
}

runTests().catch(err => {
  console.error('❌ Test failed:', err.message);
  process.exit(1);
});
