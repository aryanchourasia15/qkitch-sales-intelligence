import raw from '../data/qkitch.json';
import { predictorKeys, type Coefficient, type Inputs, type Predictor, type RegressionRow } from '../types/model';

export const data = raw;
export const rows: RegressionRow[] = raw.regression;
export const coefficients: Coefficient[] = raw.coefficients;
export const intercept = coefficients[0];
export const predictors = predictorKeys.map(key => coefficients.find(c => c.key === key)! as Coefficient & { key: Predictor; standardizedBeta: number; min: number; max: number });
export const baseline = rows[rows.length - 1];
export function predict(inputs: Inputs): number {
  if (predictorKeys.some(k => !Number.isFinite(inputs[k])) || ![0, 1].includes(inputs.cold)) throw new Error('All predictors must be finite; cold must be 0 or 1.');
  return intercept.coefficient + predictors.reduce((sum, c) => sum + c.coefficient * inputs[c.key], 0);
}
export function contributions(inputs: Inputs, reference: Inputs = baseline) {
  return predictors.map(c => ({ key: c.key, delta: c.coefficient * (inputs[c.key] - reference[c.key]) }));
}
export const format = (value: number, digits = 2) => new Intl.NumberFormat('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(value);
export const money = (value: number, digits = 1) => `$${format(value, digits)}k`;
export const signed = (value: number, digits = 2) => `${value < 0 ? '−' : '+'}${format(Math.abs(value), digits)}`;
export function effectLabel(key: Predictor, value: number, digits = 1) {
  const amount = `${value < 0 ? '−' : '+'}$${format(Math.abs(value), digits)}k`;
  if (key === 'index') return `${amount} per index point`;
  if (key === 'cold') return `${amount} in cold quarters`;
  return `${amount} per $1k`;
}
export const pValue = (value: number) => value < 0.0001 ? value.toExponential(4) : value.toFixed(6);

export const meta: Record<Predictor, { label: string; short: string; color: string; unit: string; group: string; interpretation: string }> = {
  prom: { label: 'Current promotion', short: 'Promotion', color: '#61e4f0', unit: '$k', group: 'Management input', interpretation: 'Each extra $1k of promotion this quarter goes with about $6.5k more sales this quarter.' },
  adv: { label: 'Current advertising', short: 'Advertising', color: '#ae95ff', unit: '$k', group: 'Management input', interpretation: 'Each extra $1k of advertising this quarter goes with about $2.5k more sales this quarter.' },
  prom_lag1: { label: 'Prior-quarter promotion', short: 'Prior promotion', color: '#ff927f', unit: '$k', group: 'Historical input', interpretation: 'Each $1k of promotion last quarter goes with about $3.5k less sales this quarter: stores stock up during deals, then order less.' },
  adv_lag1: { label: 'Prior-quarter advertising', short: 'Prior advertising', color: '#78e8ba', unit: '$k', group: 'Historical input', interpretation: 'Each $1k of advertising last quarter still adds about $2.9k sales this quarter: advertising keeps working.' },
  index: { label: 'Market index', short: 'Market index', color: '#f4c475', unit: 'points', group: 'External condition', interpretation: 'Each extra point on the economic index goes with about $5k less sales: the mix sells better when times are tough.' },
  cold: { label: 'Cold quarter', short: 'Seasonality', color: '#91aeff', unit: '0 / 1', group: 'External condition', interpretation: 'Cold quarters (Q1 and Q4) sell about $67k more than warm quarters (Q2 and Q3).' },
};
