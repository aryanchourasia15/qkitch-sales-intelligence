import { data, format, predictors } from '../lib/model';

export default function StrategicInsights({ onSimulate }: { onSimulate: () => void }) {
  const c=(key:string)=>predictors.find(p=>p.key===key)!;
  const k=(v:number,d=1)=>`$${format(Math.abs(v),d)}k`;
  const adv2=data.decision.advertisingTwoQuarter, prom2=data.decision.promotionTwoQuarter;
  return <section className="strategic-insights" aria-labelledby="insights-title">
    <div className="chapter-heading"><div><p className="eyebrow amber">STRATEGIC INSIGHTS · ANSWERS TO THE CASE</p><h1 id="insights-title">Three questions, <span className="serif-word">clear answers.</span></h1><p className="chapter-deck">What the model tells Sally Franklin about next year’s budget.</p></div></div>
    <div className="insight-columns">
      <article><span className="eyebrow violet">Q1 · PROMOTION OR ADVERTISING?</span><h2>Spend the next<br />$1,000 on advertising.</h2>
        <p className="insight-evidence">Advertising: <strong>+{k(c('adv').coefficient)}</strong> now <strong>+{k(c('adv_lag1').coefficient)}</strong> next quarter = <strong>+{k(adv2)}</strong><br />Promotion: <strong>+{k(c('prom').coefficient)}</strong> now <strong>−{k(c('prom_lag1').coefficient)}</strong> next quarter = <strong>+{k(prom2)}</strong></p>
        <h3>What it means</h3><p>Promotion looks stronger in the quarter it runs, but stores stock up on the deal and order less the next quarter. Advertising keeps working into the next quarter. Over two quarters, advertising brings almost twice as much sales per dollar.</p>
        <h3>Break-even</h3><p>Advertising pays for itself if the product’s gross margin is above {format(data.decision.advertisingBreakEvenMargin*100,1)}%. Promotion needs {format(data.decision.promotionBreakEvenMargin*100,1)}%.</p></article>
      <article><span className="eyebrow amber">Q2 · COUNTER-CYCLICAL?</span><h2>Yes. It sells better<br />in bad times.</h2>
        <p className="insight-evidence">Each extra point on the economic index: <strong>−{k(c('index').coefficient)}</strong> in sales<br />Statistically significant: <strong>p = {format(c('index').pValue,3)}</strong></p>
        <h3>What it means</h3><p>The economist is right. When the economy improves, sales fall; in a downturn, people switch to cheaper meals like meat loaf. A 5-point drop in the index goes with about {k(c('index').coefficient*5,0)} more sales in a quarter.</p>
        <h3>How we know</h3><p>The index has a negative effect even after accounting for spending and season. On its own it barely correlates with sales, which is why the effect was hard to see before.</p></article>
      <article><span className="eyebrow emerald">Q3 · SEASONAL?</span><h2>Yes. Cold quarters<br />sell more.</h2>
        <p className="insight-evidence">Cold quarters (Q1 and Q4): <strong>+{k(c('cold').coefficient,0)}</strong> in sales<br />Statistically significant: <strong>p = {format(c('cold').pValue,3)}</strong></p>
        <h3>What it means</h3><p>People cook meat loaf more in winter. A cold quarter sells about {k(c('cold').coefficient,0)} more than a summer quarter, with the same spending.</p>
        <h3>How we know</h3><p>When we tested all four quarters separately, Q2 and Q3 were both clearly lower than Q1, while Q4 was no different from Q1. So we grouped Q1 and Q4 as “cold”, which gives a simpler model that fits better.</p></article>
    </div>
    <div className="insight-close"><p>Sally’s recommendation</p>
      <ol className="recommendation-list">
        <li><strong>Shift budget toward advertising.</strong> It brings about {k(adv2)} of sales per $1k over two quarters, against {k(prom2)} for promotion.</li>
        <li><strong>Use promotion sparingly and time it well.</strong> Run it before cold quarters, and expect part of the boost to be taken back the next quarter.</li>
        <li><strong>Plan stock for winter and downturns.</strong> Forecast higher sales in Q1 and Q4, and when the economic index falls.</li>
      </ol>
      <span>Based on 23 quarters of history. We would confirm the actual gross margin and re-check the model as new quarters come in.</span>
      <button className="text-button" onClick={onSimulate}>Revisit the simulator</button></div>
  </section>;
}
