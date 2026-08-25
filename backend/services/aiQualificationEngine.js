/**
 * AI Lead Qualification & Seriousness Scoring Engine
 * Analyzes prospect messages, job titles, and company signals to compute
 * a 0-100 Seriousness Score and route leads to the optimal pipeline stage.
 */

class AIQualificationEngine {
  /**
   * Qualify a prospect based on message, company, role, and requirements
   * @param {Object} lead - { name, email, company, jobTitle, message, teamSize }
   * @returns {Object} Full BANT qualification breakdown & stage routing
   */
  evaluate(lead) {
    const text = `${lead.subject || ''} ${lead.message || ''}`.toLowerCase();
    const role = (lead.jobTitle || '').toLowerCase();
    const company = (lead.company || '').toLowerCase();

    // 1. Check for Immediate Disqualification (Job applications, spam, SEO pitches)
    const isDisqualified =
      text.includes('job applicant') ||
      text.includes('seo services') ||
      text.includes('guest post') ||
      text.includes('backlink') ||
      text.includes('hiring') ||
      text.includes('apply for role') ||
      text.includes('resume attached') ||
      (text.includes('student') && !text.includes('enterprise budget'));

    if (isDisqualified) {
      return {
        seriousnessScore: 12,
        seriousnessTier: 'DISQUALIFIED',
        assignedStage: 'DISQUALIFIED',
        bantBreakdown: {
          budgetScore: 0,
          authorityScore: 2,
          needScore: 5,
          timelineScore: 5
        },
        keySignals: ['Spam / Vendor Pitch / Job Seeker detected', 'Zero purchase intent signals'],
        aiSummary: 'Disqualified: Inquiry matches vendor solicitation or job applicant pattern. Archived to prevent sales rep distraction.',
        actionRequired: 'Automated polite rejection / archive.'
      };
    }

    // 2. Compute BANT Dimensions (Budget, Authority, Need, Timeline)

    // A. Budget Dimension (0-25 pts)
    let budgetScore = 12;
    const budgetSignals = [];
    if (text.includes('budget approved') || text.includes('procurement') || text.includes('$50k') || text.includes('$100k') || text.includes('enterprise plan') || text.includes('quote for') || text.includes('contract')) {
      budgetScore = 24;
      budgetSignals.push('Explicit budget / procurement approval indicated');
    } else if (text.includes('pricing') || text.includes('cost') || text.includes('how much') || text.includes('tier')) {
      budgetScore = 18;
      budgetSignals.push('Active commercial pricing inquiry');
    } else if (text.includes('free tier') || text.includes('open source') || text.includes('student discount')) {
      budgetScore = 5;
      budgetSignals.push('Budget sensitivity / free tier preference');
    }

    // B. Authority Dimension (0-25 pts)
    let authorityScore = 12;
    const authoritySignals = [];
    if (role.includes('vp') || role.includes('director') || role.includes('head of') || role.includes('founder') || role.includes('ceo') || role.includes('cro') || role.includes('chief') || role.includes('lead')) {
      authorityScore = 25;
      authoritySignals.push('Key Decision Maker / Executive role identified');
    } else if (role.includes('manager') || role.includes('engineer') || role.includes('architect') || role.includes('specialist')) {
      authorityScore = 18;
      authoritySignals.push('Technical Champion / Influencer role');
    } else if (role.includes('intern') || role.includes('student') || role.includes('assistant')) {
      authorityScore = 6;
      authoritySignals.push('Non-decision maker profile');
    }

    // C. Need Dimension (0-25 pts)
    let needScore = 14;
    const needSignals = [];
    if (text.includes('evaluating solutions') || text.includes('replace') || text.includes('problem with') || text.includes('pain point') || text.includes('need to integrate') || text.includes('50 reps') || text.includes('100 seats')) {
      needScore = 25;
      needSignals.push('High-urgency operational pain point & large user scope');
    } else if (text.includes('demo') || text.includes('trial') || text.includes('test') || text.includes('features')) {
      needScore = 19;
      needSignals.push('Active product evaluation interest');
    } else {
      needScore = 10;
      needSignals.push('General exploratory interest');
    }

    // D. Timeline Dimension (0-25 pts)
    let timelineScore = 12;
    const timelineSignals = [];
    if (text.includes('urgent') || text.includes('asap') || text.includes('this week') || text.includes('this month') || text.includes('q1') || text.includes('q2') || text.includes('q3') || text.includes('q4') || text.includes('immediate')) {
      timelineScore = 24;
      timelineSignals.push('Immediate / Defined deployment timeline');
    } else if (text.includes('next month') || text.includes('testing now') || text.includes('next quarter')) {
      timelineScore = 17;
      timelineSignals.push('Mid-term evaluation timeline');
    } else {
      timelineScore = 8;
      timelineSignals.push('Undefined / Exploratory timeline');
    }

    // 3. Compute Total Seriousness Score (0 - 100)
    const totalScore = Math.min(100, Math.max(0, budgetScore + authorityScore + needScore + timelineScore));

    // 4. Assign Pipeline Stage & Action
    let assignedStage = 'NURTURE_QUEUE';
    let seriousnessTier = 'MODERATE';
    let actionRequired = 'Enroll in automated educational email sequence.';
    let aiSummary = '';

    if (totalScore >= 80) {
      assignedStage = 'SALES_QUALIFIED_SQL';
      seriousnessTier = 'VERY_HIGH';
      actionRequired = 'Fast-track to Senior AE: Book 20m Discovery Call within 15 minutes.';
      aiSummary = `Sales Qualified Lead (${totalScore}/100): High purchase intent with budget & authority signals. Immediate AE engagement recommended.`;
    } else if (totalScore >= 55) {
      assignedStage = 'MARKETING_QUALIFIED_MQL';
      seriousnessTier = 'HIGH';
      actionRequired = 'Assign to SDR: Schedule technical product walkthrough & trial onboarding.';
      aiSummary = `Marketing Qualified Lead (${totalScore}/100): Clear product interest and active evaluation. Ready for SDR discovery.`;
    } else if (totalScore >= 35) {
      assignedStage = 'NURTURE_QUEUE';
      seriousnessTier = 'MODERATE';
      actionRequired = 'Automated Nurture: Send customer case studies and API documentation.';
      aiSummary = `Nurture Prospect (${totalScore}/100): Early research phase with undefined timeline. Low immediate buying signals.`;
    } else {
      assignedStage = 'DISQUALIFIED';
      seriousnessTier = 'LOW';
      actionRequired = 'No sales outreach required. Keep in community mailing list.';
      aiSummary = `Low Qualification (${totalScore}/100): Vague inquiry without business scope or budget context.`;
    }

    return {
      seriousnessScore: totalScore,
      seriousnessTier,
      assignedStage,
      bantBreakdown: {
        budgetScore,
        authorityScore,
        needScore,
        timelineScore
      },
      keySignals: [...budgetSignals, ...authoritySignals, ...needSignals, ...timelineSignals],
      aiSummary,
      actionRequired
    };
  }
}

module.exports = new AIQualificationEngine();
