type Props = {figure:string; title:string; period:string; detail:string};

export function ReportHeadline({figure,title,period,detail}:Props) {
  return <section className="report-headline">
    <strong>{figure}</strong>
    <div><small>{period}</small><h2>{title}</h2><p>{detail}</p></div>
  </section>;
}
