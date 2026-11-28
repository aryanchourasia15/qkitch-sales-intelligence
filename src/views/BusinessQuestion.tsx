import { researchQuestion } from '../lib/presentation';
import { data, format } from '../lib/model';

export default function BusinessQuestion({ onExplore }: { onExplore: () => void }) {
  return <section className="business-question" aria-labelledby="question-title">
    <p className="eyebrow cyan">SALLY FRANKLIN · BRAND MANAGER, QUALITY KITCHENS</p>
    <h1 id="question-title">Promote or <span className="serif-word">advertise?</span></h1>
    <p className="research-question">{researchQuestion}</p>
    <p className="question-context">Six years of quarterly data, one long-running internal debate: does promotion or advertising actually move meat loaf mix sales — and what else is driving the swings?</p>
    <div className="question-evidence"><div><strong>24</strong><span>quarters of sales and spending</span></div><div><strong>6</strong><span>sales drivers in the model</span></div><div><strong>{format(data.stats.adjustedRSquared*100,0)}%</strong><span>of sales swings explained</span></div></div>
    <div className="story-preview"><p><span>1 · Promotion or advertising?</span> Where should the next $1,000 go?</p><p><span>2 · Counter-cyclical?</span> Does the mix sell better in bad times?</p><p><span>3 · Seasonal?</span> Do colder quarters sell more?</p></div>
    <div className="question-action"><button className="primary-action" onClick={onExplore}>Explore the Sales Network</button></div>
  </section>;
}
