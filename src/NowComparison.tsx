import {useId, useState} from 'react';
import {ArrowUpRight, Info} from 'lucide-react';
import {report, num, monthLabel, route} from './model';
import {Link} from './router';

type Measure = 'clicks' | 'impressions' | 'sessions' | 'enquiries';
type NumericMeasure = Exclude<Measure, 'enquiries'>;
const measures: {id:Measure; label:string; source:string; meaning:string}[] = [
  {id:'clicks',label:'Clicks from Google',source:'Search Console · web search',meaning:'Times someone chose the clinic website in Google search results.'},
  {id:'impressions',label:'Appearances in Google',source:'Search Console · web search',meaning:'Times Google showed a clinic page in search results, whether it was clicked or not.'},
  {id:'sessions',label:'Google organic visits',source:'Analytics · clinic website',meaning:'Recorded website sessions from google / organic. A visit and a search click are different measures.'},
  {id:'enquiries',label:'Enquiries',source:'Measurement baseline',meaning:'October’s genuine enquiry total is unavailable. Contact events are not confirmed enquiries or admissions.'},
];
const months=[report.months[0],report.months[5],report.octoberRefresh.current];
const days=(month:string)=>new Date(Number(month.slice(0,4)),Number(month.slice(5,7)),0).getDate();
const daily=(value:number,month:string)=>value/days(month);
const delta=(now:number,before:number)=>((now-before)/before)*100;
const signed=(value:number)=>`${value>0?'+':'−'}${Math.abs(value).toFixed(1)}%`;
const comparisonPhrase=(value:number,month:string)=>Math.abs(value)<1?`about the same per day as ${month}`:`${Math.abs(value).toFixed(1)}% ${value>0?'more':'fewer'} per day than ${month}`;
const comparison=(measure:NumericMeasure,monthIndex:number)=>delta(daily(months[2][measure]!,months[2].month),daily(months[monthIndex][measure]!,months[monthIndex].month));

export default function NowComparison(){
  const [selected,setSelected]=useState<Measure>('clicks');
  const [activePeriod,setActivePeriod]=useState(2);
  const groupId=useId().replaceAll(':','');
  const current=report.octoberRefresh.current;
  const choice=measures.find(item=>item.id===selected)!;
  const hasValues=selected!=='enquiries';
  const metric=selected as NumericMeasure;
  const values=hasValues?months.map(month=>daily(month[metric]!,month.month)):[];
  const max=Math.max(1,...values);
  const april=hasValues?comparison(metric,0):null;
  const september=hasValues?comparison(metric,1):null;
  const pick=(id:Measure)=>{setSelected(id);setActivePeriod(2)};
  const total=hasValues?current[metric]!:null;
  const narrative=hasValues
    ? `${num(total)} ${selected==='clicks'?'clicks from Google':selected==='impressions'?'appearances in Google':'Google organic visits'} in October (${num(values[2],1)} a day): ${comparisonPhrase(september!,'September')}, and ${comparisonPhrase(april!,'April')}.`
    : 'October’s genuine enquiry total is unavailable. Contact tracking began late in the month, so there is no fair April or September comparison.';
  return <section className="now-comparison" aria-labelledby="now-comparison-title">
    <div className="now-comparison-heading"><div><h2 id="now-comparison-title">Where the clinic stood</h2><p>October against September and April. Choose a measure to see the comparison.</p></div><span>October 2026 · saved 2 November</span></div>
    <div className="now-measures" role="radiogroup" aria-label="Choose a measure">
      {measures.map(item=>{
        const available=item.id!=='enquiries';
        const key=item.id as NumericMeasure;
        const selectedCard=selected===item.id;
        return <label className={`now-measure ${selectedCard?'selected':''}`} key={item.id} htmlFor={`${groupId}-${item.id}`}>
          <input id={`${groupId}-${item.id}`} type="radio" name={`${groupId}-measure`} checked={selectedCard} onChange={()=>pick(item.id)}/>
          <span className="now-measure-label">{item.label}</span>
          <strong>{available?num(current[key]):'—'}</strong>
          <span className="now-mini-bars" aria-hidden="true">{available?months.map((month,index)=><i key={month.month} style={{height:`${Math.max(15,daily(month[key]!,month.month)/Math.max(...months.map(p=>daily(p[key]!,p.month)))*100)}%`}} className={index===2?'current':''}/>):<i className="missing"/>}</span>
          {available?<span className="now-measure-deltas"><span>{signed(comparison(key,1))} <small>per day vs September</small></span><span>{signed(comparison(key,0))} <small>per day vs April</small></span></span>:<span className="now-measure-deltas"><span>October count unavailable</span><small>No historical comparison</small></span>}
        </label>;
      })}
    </div>
    <div className="now-detail" aria-live="polite">
      <div className="now-detail-copy"><h3>{narrative}</h3><p>{choice.meaning}</p><div className="now-context"><Info size={18} aria-hidden="true"/><p>{hasValues?'All three periods are complete calendar months, so the bars compare daily averages. October figures were saved on 2 November and may still settle. Most website improvements began on 20 October; this comparison does not establish their effect.':'The report starts a new enquiry measurement baseline in November. It does not treat tracked clicks or chat opens as genuine enquiries.'}</p></div></div>
      {hasValues?<div className="now-chart" aria-label={`${choice.label} per day in April, September and October 2026`}>
        <div className="now-chart-deltas"><span>{signed(april!)} vs April</span><span>{signed(september!)} vs September</span></div>
        <div className="now-bars">{months.map((month,index)=>{
          const value=values[index];
          return <button type="button" key={month.month} className={`now-bar ${index===2?'current':''} ${activePeriod===index?'active':''}`} aria-pressed={activePeriod===index} aria-label={`${monthLabel(month.month)}: ${num(value,1)} ${choice.label.toLowerCase()} per day, ${num(month[metric]!)} in ${days(month.month)} days`} onClick={()=>setActivePeriod(index)}>
            <span className="now-bar-value">{num(value,1)}</span><span className="now-bar-track"><i style={{height:`${Math.max(12,value/max*100)}%`}}/></span><strong>{monthLabel(month.month,true)}</strong><small>{index===0?'Six months earlier':index===1?'A month earlier':'Report month'}</small>
          </button>;
        })}</div>
        <p className="now-bar-readout">{monthLabel(months[activePeriod].month)}: {num(months[activePeriod][metric]!)} in {days(months[activePeriod].month)} days · {num(values[activePeriod],1)} a day</p>
      </div>:<div className="now-empty"><span aria-hidden="true">—</span><h4>Start with a dependable count</h4><p>October cannot be compared with earlier months. The Enquiries page shows what tracking has been checked and what remains open.</p><Link to={route('enquiries')}>See enquiry measurement <ArrowUpRight size={17}/></Link></div>}
      <details className="now-table"><summary>Show as a table</summary><div className="now-table-scroll"><table><caption>{choice.label}: April, September and October 2026</caption><thead><tr><th scope="col">Month</th><th scope="col">Total</th><th scope="col">Days</th><th scope="col">Per day</th><th scope="col">Change to October</th></tr></thead><tbody>{months.map((month,index)=><tr key={month.month}><th scope="row">{monthLabel(month.month)}{index===2?' · report month':''}</th><td>{hasValues?num(month[metric]!):'Unavailable'}</td><td>{days(month.month)}</td><td>{hasValues?num(values[index],1):'—'}</td><td>{hasValues&&index<2?signed(comparison(metric,index)):'—'}</td></tr>)}</tbody></table></div></details>
      <p className="now-source">{selected==='enquiries'?'Measurement baseline · October count unavailable.':selected==='sessions'?'Analytics · google / organic sessions for the clinic stream. October is provisional.':'Search Console · web search across all countries and devices. October is provisional.'}</p>
    </div>
  </section>;
}
