import { useState } from 'react';
import { CartesianGrid, ComposedChart, Line, ReferenceLine, ResponsiveContainer, Scatter, ScatterChart, Tooltip, XAxis, YAxis } from 'recharts';
import { data, format, money, rows, signed } from '../lib/model';

const grid = '#ffffff09';
const axis = { fontSize: 12, fill: '#97a3b8', fontFamily: 'DM Sans' };
function SalesTooltip({ active, payload }: any) {
  if (!active || !payload?.length) return null;
  const row = payload[0].payload;
  return <div className="chart-tooltip"><p className="eyebrow">QUARTER {row.obs}</p><p>Actual <strong>{money(row.sales, 2)}</strong></p><p>Fitted <strong>{money(row.fitted, 2)}</strong></p><p>Residual <strong>{signed(row.residual)}k</strong></p></div>;
}
function ResidualTooltip({ active, payload }: any) {
  if (!active || !payload?.length) return null;
  const row = payload[0].payload;
  return <div className="chart-tooltip"><p className="eyebrow">QUARTER {row.obs}</p><p>Fitted <strong>{money(row.fitted, 2)}</strong></p><p>Residual <strong>{signed(row.residual)}k</strong></p></div>;
}

export default function ModelValidation({ quarter, onQuarter, reduced, presentation = false }: { quarter: number; onQuarter: (q: number) => void; reduced: boolean; presentation?: boolean }) {
  const [residualView, setResidualView] = useState<'time' | 'fitted'>('time');
  const [showDiagnostics,setShowDiagnostics]=useState(false);
  const current = rows.find(r => r.obs === quarter)!;
  return <>
    <div className="chapter-heading"><div><p className="eyebrow violet">MODEL VALIDATION</p><h1>Can we trust<br className="mobile-break" /><span className="validation-title-space"> </span><span className="serif-word">the model?</span></h1><p className="chapter-deck">It explains {format(data.stats.adjustedRSquared*100,0)}% of the quarter-to-quarter swings in sales, and every driver is statistically significant.</p></div><span className="context-badge">QUARTERS 2–24</span></div>
    <section className="fit-metrics" aria-label="In-sample fit statistics">
      {[
        ['R²', format(data.stats.rSquared,2), 'Share of sales swings explained'],
        ['Adjusted R²', format(data.stats.adjustedRSquared,2), 'Adjusted for six drivers'],
        ['Typical error', money(data.stats.residualStandardError,0), 'Average miss per quarter'],
        ['Quarters used', String(data.stats.observations), 'Quarter 1 has no prior quarter'],
      ].map(([label,value,note]) => <div key={label}><span className="eyebrow">{label}</span><strong>{value}</strong><span className="muted small">{note}</span></div>)}
    </section>
    <section className="chart-section">
      <div className="section-heading"><div><h2>Predicted vs actual sales.</h2><p className="muted small">Actual and fitted quarterly sales · $ thousands</p></div><div className="chart-legend"><span><i className="legend-line cyan-bg" />Actual</span><span><i className="legend-line violet-bg" />Fitted</span></div></div>
      <div className="sales-chart" data-testid="actual-fitted-chart">
        <ResponsiveContainer width="100%" height="100%"><ComposedChart data={rows} margin={{ left: 0, right: 20, top: 20, bottom: 5 }} onClick={(event: any) => { const obs=Number(event?.activeLabel); if(rows.some(r=>r.obs===obs)) onQuarter(obs); }} accessibilityLayer>
          <CartesianGrid stroke={grid} vertical={false} /><XAxis dataKey="obs" tick={axis} tickLine={false} axisLine={false} tickFormatter={v=>`Q${v}`} minTickGap={20} /><YAxis tick={axis} tickLine={false} axisLine={false} width={48} domain={[0,800]} />
          <Tooltip content={<SalesTooltip />} cursor={{ stroke: '#c1d3ed35', strokeDasharray:'3 5' }} />
          <ReferenceLine x={quarter} stroke="#c1d3ed40" strokeDasharray="3 5" />
          <Line type="linear" dataKey="sales" stroke="#61e4f0" strokeWidth={2.5} dot={{r:3,fill:'#080b12',strokeWidth:1.5}} activeDot={{r:6}} isAnimationActive={!reduced} animationDuration={500} />
          <Line type="linear" dataKey="fitted" stroke="#ae95ff" strokeWidth={2} strokeDasharray="5 4" dot={false} isAnimationActive={!reduced} animationDuration={500} />
        </ComposedChart></ResponsiveContainer>
      </div>
      <div className="chart-selection"><label htmlFor="validation-quarter">Inspect quarter <select id="validation-quarter" value={quarter} onChange={e=>onQuarter(Number(e.target.value))}>{rows.map(r=><option key={r.obs} value={r.obs}>Q{r.obs}</option>)}</select></label><span>Actual <strong>{money(current.sales,2)}</strong></span><span>Fitted <strong>{money(current.fitted,2)}</strong></span><span>Residual <strong className={current.residual<0?'coral':'cyan'}>{signed(current.residual)}k</strong></span></div>
    </section>
    {presentation && <div className="validation-presentation-note"><p><strong>The predicted line tracks actual sales closely.</strong> The model explains 86% of sales swings with six drivers. With only 23 quarters, we would re-check it as new quarters come in.</p><button className="text-button" aria-expanded={showDiagnostics} onClick={()=>setShowDiagnostics(v=>!v)}>{showDiagnostics?'Hide residuals and technical detail':'Inspect residuals and technical detail'}</button></div>}
    {(!presentation || showDiagnostics) && <div className="validation-diagnostics"><div className="validation-bottom">
      <section className="residual-section"><div className="section-heading"><div><h2>What remains unexplained.</h2><p className="muted small">Residual = actual − fitted · $k</p></div><div className="segmented" aria-label="Residual plot type"><button aria-pressed={residualView==='time'} onClick={()=>setResidualView('time')}>Over time</button><button aria-pressed={residualView==='fitted'} onClick={()=>setResidualView('fitted')}>Vs fitted</button></div></div>
        <div className="residual-chart"><ResponsiveContainer width="100%" height="100%"><ScatterChart margin={{top:15,right:20,left:0,bottom:10}} accessibilityLayer>
          <CartesianGrid stroke={grid} vertical={false}/><XAxis type="number" dataKey={residualView==='time'?'obs':'fitted'} domain={residualView==='time'?[2,24]:['auto','auto']} tick={axis} axisLine={false} tickLine={false} tickFormatter={v=>residualView==='time'?`Q${v}`:String(Math.round(v))} /><YAxis type="number" dataKey="residual" domain={[-130,100]} tick={axis} axisLine={false} tickLine={false} width={45}/><ReferenceLine y={0} stroke="#ffffff35" strokeDasharray="4 4"/><Tooltip content={<ResidualTooltip/>}/><Scatter data={rows} fill="#91aeff" isAnimationActive={!reduced} onClick={(point: any)=>point.obs && onQuarter(point.obs)} shape={(props: any)=><circle cx={props.cx} cy={props.cy} r={props.payload.obs===quarter?6:3.5} fill={props.payload.obs===quarter?'#61e4f0':'#91aeff'} fillOpacity={.85}/>}/>
        </ScatterChart></ResponsiveContainer></div><p className="muted tiny">{residualView==='time'?'Quarter sequence':'Fitted sales ($k)'} · Patterns can suggest issues; this plot does not establish that assumptions hold.</p>
      </section>
      <aside className="limitation-note"><span className="eyebrow amber">KEEP IN MIND</span><h2>A small sample,<br />a bigger market.</h2><p>The model explains 86% of past sales swings, but it is built on only the 23 quarters of data we have.</p><p>It shows which drivers move with sales, but it has not been tested on new quarters yet. Forecasts should be checked as new data comes in.</p></aside>
    </div>
    <details className="method-detail"><summary>Historical observations & complete fit statistics</summary><div className="table-scroll"><table><caption>Source: Regression input!A2:J24 · $ thousands</caption><thead><tr><th>Quarter</th><th>Actual</th><th>Fitted</th><th>Residual</th></tr></thead><tbody>{rows.map(r=><tr key={r.obs} className={r.obs===quarter?'table-selected':''}><th><button onClick={()=>onQuarter(r.obs)}>Q{r.obs}</button></th><td>{format(r.sales)}</td><td title={String(r.fitted)}>{format(r.fitted,6)}</td><td title={String(r.residual)}>{signed(r.residual,6)}</td></tr>)}</tbody></table></div><p>Multiple R: {data.stats.multipleR} · F(6,16): {data.stats.fStatistic} · Significance F: {data.stats.significanceF} · Regression SS: {data.stats.regressionSS} · Residual SS: {data.stats.residualSS}. Source: Model output!B5:B13, J9:K9.</p></details></div>}
  </>;
}
