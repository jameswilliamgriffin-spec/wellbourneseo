import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const data=JSON.parse(readFileSync(new URL('../src/data/report.json',import.meta.url),'utf8'));

test('October reporting keeps enquiry counts unavailable and baseline periods explicit',()=>{
  assert.equal(data.meta.month,'2026-10');
  assert.equal(data.meta.enquiries,null);assert.equal(data.meta.currentMetrics.month,'2026-10');
  assert.equal(data.meta.previous,'2026-09');assert.equal(data.meta.sixMonthsAgo,'2026-04');assert.equal(data.meta.nextMonth,'2026-11');
  assert(data.months.every(p=>p.month<'2026-10'));
});
test('monthly headline scopes are separate and CTR reconciles to source totals',()=>{
  assert.equal(data.months.length,6);assert.equal(data.ukMonths.length,15);
  const sept=data.months.at(-1);assert.equal(sept.clicks,619);assert.equal(sept.impressions,192790);assert.equal(sept.sessions,681);
  const uk=data.ukMonths.at(-1);assert.equal(uk.clicks,539);assert.equal(uk.impressions,164367);assert.equal(uk.sessions,null);
  for(const p of [...data.months,...data.ukMonths])assert(Math.abs(p.ctr-p.clicks/p.impressions)<1e-10);
});
test('all 95 original terms survive with unavailable, partial and out-of-top-100 checks distinct',()=>{
  assert.equal(data.keywords.length,95);assert.equal(new Set(data.keywords.map(k=>k.id)).size,95);
  assert.equal(data.keywords.filter(k=>k.status==='branded').length,4);
  assert.equal(data.keywords.filter(k=>k.rankState==='found').length,61);
  assert.equal(data.keywords.filter(k=>k.rankState==='error').length,1);
  assert.equal(data.keywords.filter(k=>k.rankState==='partial').length,2);
  assert.equal(data.keywords.filter(k=>k.rankState==='not-found').length,31);
  for(const k of data.keywords){
    if(k.rankState==='found')assert(k.rank>=1&&k.rank<=100);
    else assert.equal(k.rank,null);
    if(k.rankState==='not-found')assert.equal(k.depth,100);
    assert(k.location);assert(!('previousRank' in k));
  }
});
test('AI report preserves a complete dated baseline and no invented history',()=>{
 assert.equal(data.questions.length,25);assert.equal(data.aiBaseline.results.length,75);
 assert.equal(data.aiBaseline.previousMonth,null);assert.equal(data.aiBaseline.sixMonthsAgo,null);
 assert.equal(data.aiBaseline.baselineDate,'2026-10-27');
});
test('report snapshot keeps source limitations and does not include authentication secrets',()=>{
 assert.equal(data.octoberRefresh.current.clicks,637);assert.equal(data.octoberRefresh.current.impressions,145898);assert.equal(data.octoberRefresh.current.sessions,571);
 assert(data.backlinks.previousMonth===null);assert(data.sources.some(s=>s.id==='october-refresh'));
 const raw=JSON.stringify(data);assert(!/GOCSPX-|refresh_token|client_secret|sessionSecret/.test(raw));
});

test('November month-end aggregates reconcile to complete daily series',()=>{
 const nov=JSON.parse(readFileSync(new URL('../src/data/november.json',import.meta.url),'utf8'));
 assert.equal(nov.periodEnd,'2026-11-30');
 assert.equal(nov.comparisonEnd,'2026-10-31');
 for(const month of ['oct','nov']){
  assert.equal(nov[month].daily.length,month==='oct'?31:30);
  assert.equal(nov[month].clicks,nov[month].daily.reduce((sum,row)=>sum+row.clicks,0));
  assert.equal(nov[month].impressions,nov[month].daily.reduce((sum,row)=>sum+row.impressions,0));
  assert.equal(nov[month].sessions,nov[month].daily.reduce((sum,row)=>sum+row.sessions,0));
  assert(nov[month].pageOneAppearances<=nov[month].impressions);
 }
 assert.equal(nov.nov.clicks,823);assert.equal(nov.oct.clicks,637);
 assert.equal(nov.nov.pageOneQueries,576);assert.equal(nov.oct.pageOneQueries,352);
});

test('November detail pages retain compatible dates and distinct enquiry measures',()=>{
 const d=JSON.parse(readFileSync(new URL('../src/data/novemberDetails.json',import.meta.url),'utf8'));
 assert.equal(d.gscPeriod,'2026-11-01/2026-11-30');
 assert.equal(d.gscComparison,'2026-10-01/2026-10-31');
 assert.equal(d.gbpPeriod,'2026-11-01/2026-11-30');
 assert.equal(d.gbpComparison,'2026-10-01/2026-10-31');
 assert(d.ukSearch.nov.clicks<=823);
 assert.equal(d.enquiryEvents.generate_lead,3);
 assert.equal(d.enquiryEvents.live_chat_started,21);
 assert.equal(d.enquiryEvents.phone_click,22);
 assert.match(d.eventMethod,/exactly production/);
 assert.equal(d.referrals.sessions,d.referrals.sources.reduce((sum,row)=>sum+row.sessions,0));
 assert(d.pages.every(row=>row.previousClicks==null||row.previousClicks>=0));
});

test('November AI movement reconciles across the same 66 discovery pairs',()=>{
 const ai=JSON.parse(readFileSync(new URL('../src/data/novemberAI.json',import.meta.url),'utf8'));
 assert.equal(ai.attemptedPairs,75);assert.equal(ai.usablePairs,75);
 const rows=ai.questions.filter(q=>q.cohort==='non_branded').flatMap(q=>q.pairs);
 assert.equal(rows.length,66);assert(rows.every(p=>p.comparable));
 const count=(month,key)=>rows.filter(p=>p[month][key]===true).length;
 assert.equal(ai.nonBranded.octoberNamed,count('october','named'));
 assert.equal(ai.nonBranded.novemberNamed,count('november','named'));
 assert.equal(ai.nonBranded.octoberLinked,count('october','linked'));
 assert.equal(ai.nonBranded.novemberLinked,count('november','linked'));
 for(const [key,movement] of [['named','namedMovement'],['linked','linkedMovement']]){
  assert.equal(rows.filter(p=>p[movement]==='gained').length,ai.nonBranded[`${key}Gains`]);
  assert.equal(rows.filter(p=>p[movement]==='lost').length,ai.nonBranded[`${key}Losses`]);
 }
 assert.equal(ai.nonBranded.novemberNamed-ai.nonBranded.octoberNamed,ai.nonBranded.namedGains-ai.nonBranded.namedLosses);
 assert.equal(ai.nonBranded.novemberLinked-ai.nonBranded.octoberLinked,ai.nonBranded.linkedGains-ai.nonBranded.linkedLosses);
});

// Protect the distinction between the client email, API actions and measured website visits.
test('Business Profile totals and client email reconcile without inventing October email counts',()=>{
 const d=JSON.parse(readFileSync(new URL('../src/data/novemberDetails.json',import.meta.url),'utf8'));
 for(const key of ['oct','nov']){
  const b=d.businessProfile[key];
  assert.equal(b.PROFILE_VIEWS,b.BUSINESS_IMPRESSIONS_MOBILE_SEARCH+b.BUSINESS_IMPRESSIONS_DESKTOP_SEARCH+b.BUSINESS_IMPRESSIONS_MOBILE_MAPS+b.BUSINESS_IMPRESSIONS_DESKTOP_MAPS);
 }
 const e=d.clientEmail,b=d.businessProfile.nov;
 assert.equal(e.interactions,e.calls+e.websiteVisits+e.directions+e.chatClicks);
 assert.equal(e.calls,b.CALL_CLICKS);assert.equal(e.websiteVisits,b.WEBSITE_CLICKS);assert.equal(e.directions,b.BUSINESS_DIRECTION_REQUESTS);
 assert.equal(e.profileViews,b.PROFILE_VIEWS);
 assert.equal(d.businessProfile.oct.WEBSITE_CLICKS,207);
 assert.equal(d.businessProfile.oct.CALL_CLICKS,43);
 assert.match(d.eventMethod,/October comparison is withheld/);
 assert(!('octoberInteractions' in e));
});

test('November quality list accounts for each source page and link occurrence',()=>{
 const load=name=>JSON.parse(readFileSync(new URL('../src/data/'+name+'.json',import.meta.url),'utf8'));
 const links=load('novemberLinkReview'), snapshot=load('novemberBacklinks');
 assert.equal(new Set(links.map(row=>row.url)).size,59);
 assert.equal(links.reduce((total,row)=>total+row.count,0),snapshot.november.linkOccurrences);
 assert(links.every(row=>['Good','Bad','Needs review'].includes(row.rating)&&row.reason&&row.count>0));
 assert(snapshot.added.every(row=>links.some(link=>link.url===row.url)));
 assert(snapshot.absent.every(row=>!links.some(link=>link.url===row.url)));
});
