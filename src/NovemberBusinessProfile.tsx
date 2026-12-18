import details from './data/novemberDetails.json';
import month from './data/november.json';
import {num,pct} from './model';
import {Note,Section} from './components';
import {Link} from './router';

export const change=(now:number,before:number)=>before===0?'No percentage baseline':`${now>=before?'+':'−'}${num(Math.abs((now-before)/before)*100,1)}%`;
const absolute=(now:number,before:number)=>`${now>=before?'+':'−'}${num(Math.abs(now-before))}`;
const rows=[
 ['PROFILE_VIEWS','Profile views · Search and Maps'],
 ['WEBSITE_CLICKS','Website-button clicks'],
 ['CALL_CLICKS','Call-button clicks'],
 ['BUSINESS_DIRECTION_REQUESTS','Direction requests'],
] as const;

export function NovemberBusinessSummary(){
 const bp=details.businessProfile;
 return <Section title="What the client’s Google email means" description="Business Profile activity and website search performance moved in different directions in November.">
 <div className="nov-summary-grid"><article><span>Business Profile</span><h2>Fewer website clicks.</h2><p>{num(bp.nov.WEBSITE_CLICKS)} versus {num(bp.oct.WEBSITE_CLICKS)} in October ({change(bp.nov.WEBSITE_CLICKS,bp.oct.WEBSITE_CLICKS)}). Call-button clicks were {num(bp.nov.CALL_CLICKS)} versus {num(bp.oct.CALL_CLICKS)}; direction requests rose to {num(bp.nov.BUSINESS_DIRECTION_REQUESTS)} from {num(bp.oct.BUSINESS_DIRECTION_REQUESTS)}.</p></article>
 <article><span>Website search</span><h2>More Google clicks.</h2><p>Search Console recorded {num(month.nov.clicks)} website clicks versus {num(month.oct.clicks)} ({change(month.nov.clicks,month.oct.clicks)}), with appearances {change(month.nov.impressions,month.oct.impressions)}. The profile email alone does not describe overall website SEO performance.</p></article>
 <article><span>Measured visits</span><h2>A gap to investigate.</h2><p>Analytics Google organic sessions fell to {num(month.nov.sessions)} from {num(month.oct.sessions)} ({change(month.nov.sessions,month.oct.sessions)}). This is a measured decline, but its cause is unconfirmed. Review consent, attribution and measurement alongside traffic quality.</p></article></div>
 <Note>More search visibility has not established more qualified enquiries or admissions. Business Profile actions, website search clicks and Analytics sessions are different measures and may overlap; do not add them together.</Note>
 <Link className="text-link" to="/reports/2026-11/keywords">See the Business Profile comparison and email reconciliation</Link>
 </Section>;
}

export function NovemberBusinessProfile(){
 const bp=details.businessProfile;
 const email=details.clientEmail;
 const searchViews=(key:'nov'|'oct')=>bp[key].BUSINESS_IMPRESSIONS_MOBILE_SEARCH+bp[key].BUSINESS_IMPRESSIONS_DESKTOP_SEARCH;
 const mapsViews=(key:'nov'|'oct')=>bp[key].BUSINESS_IMPRESSIONS_MOBILE_MAPS+bp[key].BUSINESS_IMPRESSIONS_DESKTOP_MAPS;
 return <>
 <Section title="Business Profile · November versus October" description="1–30 November versus 1–31 October. Retrieved 7 December; all expected daily dates were returned for all seven API metrics.">
 <div className="table-card"><div className="table-scroll"><table className="data-table"><caption>Full calendar months · Google Business Profile Performance API</caption><thead><tr><th>Measure</th><th>October · 31 days</th><th>November · 30 days</th><th>Change</th><th>Change %</th></tr></thead><tbody>{rows.map(([key,label])=><tr key={key}><th>{label}</th><td>{num(bp.oct[key])}</td><td>{num(bp.nov[key])}</td><td>{absolute(bp.nov[key],bp.oct[key])}</td><td>{change(bp.nov[key],bp.oct[key])}</td></tr>)}</tbody></table></div></div>
 <p>Website-button clicks per day fell from {num(bp.oct.WEBSITE_CLICKS/31,2)} to {num(bp.nov.WEBSITE_CLICKS/30,2)} ({change(bp.nov.WEBSITE_CLICKS/30,bp.oct.WEBSITE_CLICKS/31)}). November’s shorter calendar accounts for part of the total difference, but the daily rate also declined.</p>
 <div className="nov-summary-grid"><article><span>Search visibility</span><h2>{change(searchViews('nov'),searchViews('oct'))} Search views</h2><p>Views on Google Search rose from {num(searchViews('oct'))} to {num(searchViews('nov'))}.</p></article><article><span>Maps visibility</span><h2>{change(mapsViews('nov'),mapsViews('oct'))} Maps views</h2><p>Maps views fell from {num(mapsViews('oct'))} to {num(mapsViews('nov'))}. On 30 October alone, Google recorded 170 of October’s {num(bp.oct.BUSINESS_IMPRESSIONS_DESKTOP_MAPS)} desktop Maps views. The other 30 days had {num(bp.oct.BUSINESS_IMPRESSIONS_DESKTOP_MAPS-170)}, close to November’s {num(bp.nov.BUSINESS_IMPRESSIONS_DESKTOP_MAPS)}.</p></article><article><span>Interpretation</span><h2>Mixed local performance.</h2><p>Combined profile views changed by {change(bp.nov.PROFILE_VIEWS,bp.oct.PROFILE_VIEWS)}, while website clicks fell more sharply. This warrants a review of Maps exposure and profile actions; it does not establish a ranking penalty or its cause.</p></article></div>
 <Note>Profile views are the sum of Google’s four Search/Maps device metrics, not unique people across the month. Call-button clicks do not establish connected calls; directions do not establish attendance; website-button clicks do not guarantee a measured website session.</Note>
 </Section>
 <Section title="Reconciling the client’s email" description="The supplied photograph is a second source. Its displayed percentages are preserved rather than used to invent October counts.">
 <p>The email reports <strong>{num(email.interactions)} interactions</strong>: {email.websiteVisits} website visits, {email.calls} calls, {email.directions} direction requests and {email.chatClicks} chat clicks. These categories sum to 264 actions; they are not 264 unique leads. The API confirms the November website, call-button and direction counts. Chat clicks are available here from the email only.</p>
 <div className="table-card"><div className="table-scroll"><table className="data-table"><thead><tr><th>Email measure</th><th>November shown</th><th>Email’s stated change</th></tr></thead><tbody><tr><th>Calls</th><td>{email.calls}</td><td>{email.reportedChanges.calls}</td></tr><tr><th>Chat clicks</th><td>{email.chatClicks}</td><td>{email.reportedChanges.chatClicks}</td></tr><tr><th>Direction requests</th><td>{email.directions}</td><td>{email.reportedChanges.directions}</td></tr><tr><th>Website visits from profile</th><td>{email.websiteVisits}</td><td>{email.reportedChanges.websiteVisits}</td></tr><tr><th>Profile views</th><td>{num(email.profileViews)}</td><td>{email.reportedChanges.profileViews}</td></tr><tr><th>Searches</th><td>{email.searches}</td><td>{email.reportedChanges.searches}</td></tr></tbody></table></div></div>
 <Note>The API returns 43 October call-button clicks and 40 in November, a {change(40,43)} change; the email displays −6%. The underlying November counts agree. The reason for the percentage difference is not verified, so the table above uses the dated API counts. Email searches and chat clicks have not been independently reproduced by this seven-metric API extract. Searches are not Search Console clicks or website sessions.</Note>
 </Section>
 <Section title="Does this mean SEO is down?">
 <p><strong>The evidence is mixed.</strong> Business Profile website actions fell, but website clicks from Google web search rose {change(month.nov.clicks,month.oct.clicks)} and impressions rose {change(month.nov.impressions,month.oct.impressions)}. UK web clicks also rose from {num(details.ukSearch.oct.clicks)} to {num(details.ukSearch.nov.clicks)}. The decline in profile actions therefore coexists with broader search growth.</p>
 <p>Search click-through rate fell from {pct(month.oct.ctr,2)} to {pct(month.nov.ctr,2)}. Average observed position was {num(month.oct.position,2)} in October and {num(month.nov.position,2)} in November. Visibility growth does not prove every important phrase improved or that the extra clicks were prospective patients.</p>
 <p>Analytics organic sessions fell {change(month.nov.sessions,month.oct.sessions)} despite the Search Console increase. Sessions with source/medium “(not set)” rose from 19 to 80, which is a diagnostic clue, not proof that lost organic sessions were reassigned there. Check consent, tag delivery, source attribution and landing-page engagement before explaining the difference to the client.</p>
 <p>Confirm qualified enquiries and admissions against clinic records before judging business impact. November’s measured form and chat actions appear separately on the enquiries page.</p>
 <a className="text-link" href="/downloads/November_2026_Comparison.json" download>Download the dated November comparison data</a>
 </Section>
 </>;
}
