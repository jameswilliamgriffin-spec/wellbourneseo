import {useState} from 'react';
import links from './data/novemberLinkReview.json';
import snapshot from './data/novemberBacklinks.json';

const recent=new Set(snapshot.added.map(row=>row.url));
const categories=['All','Good','Bad','Needs review'];
const count=(rows:typeof links)=>rows.reduce((total,row)=>total+row.count,0);
const date=new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});

export function BacklinkReview(){
  const [filter,setFilter]=useState('All');
  const [query,setQuery]=useState('');
  const [newOnly,setNewOnly]=useState(false);
  const search=query.trim().toLowerCase();
  const matches=links.filter(row=>(!newOnly||recent.has(row.url)) &&
    [row.url,row.target,row.reason].some(value=>value.toLowerCase().includes(search)));
  const group=(key:string)=>matches.filter(row=>key==='All'||row.rating===key);
  const shown=group(filter);

  return <section className="link-review">
    <h2>All {count(links)} backlinks</h2>
    <p>DataForSEO found links on {links.length} source pages by 24 November 2026. Some pages link more than once. These ratings reflect the recorded page context, not a verdict from Google or a live check.</p>
    <div className="review-tools">
      <input type="search" aria-label="Search backlinks" placeholder="Search website, page or reason" value={query} onChange={e=>setQuery(e.target.value)}/>
      <label><input type="checkbox" checked={newOnly} onChange={e=>setNewOnly(e.target.checked)}/> Newly detected only</label>
    </div>
    <div className="review-filters" role="group" aria-label="Backlink quality">
      {categories.map(key=><button key={key} aria-pressed={filter===key} onClick={()=>setFilter(key)}>{key} <b>{count(group(key))}</b></button>)}
    </div>
    <p className="review-key"><b>Good</b> means relevant to the clinic or useful to readers. <b>Bad</b> flags link selling, unrelated promotions or repetitive listings. <b>Needs review</b> means the evidence is inconclusive.</p>
    <details className="review-help"><summary>Are the link-building adverts harmful?</summary>
      <p>Five of the eight newly detected links came from pages promoting link schemes. We would avoid these services. The adverts do not prove the clinic bought links or received a penalty.</p>
      <p>Check past outreach records and Search Console for manual actions. A low rating alone is no reason to disavow a link. See <a href="https://developers.google.com/search/docs/essentials/spam-policies#link-spam" rel="noreferrer" target="_blank">Google’s link spam policy</a> and <a href="https://support.google.com/webmasters/answer/2648487?hl=en" rel="noreferrer" target="_blank">disavow guidance</a>.</p>
    </details>
    <p role="status">Showing {count(shown)} of {count(links)} backlinks across {shown.length} source {shown.length===1?'page':'pages'}</p>
    {!shown.length && <button onClick={()=>{setQuery('');setFilter('All');setNewOnly(false)}}>Clear all filters</button>}
    <ul className="review-list">{shown.map(row=><li key={row.url}>
      <div><strong>{new URL(row.url).hostname}</strong>
        <span className="review-date">{row.count} {row.count===1?'link':'links'} · First seen {date.format(new Date(row.firstSeen))}{recent.has(row.url)?' · New':''}</span>
        <span className="source-address">{row.url}</span>
        <span>Links to <b>{new URL(row.target).pathname==='/'?'Homepage':new URL(row.target).pathname}</b></span>
      </div>
      <div><b className="review-rating" data-rating={row.rating}>{row.rating}</b><p>{row.reason}</p></div>
    </li>)}</ul>
  </section>;
}
