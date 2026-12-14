import { useState } from 'react';
import { PageLayout } from '../components/Layout';
import { Select } from '../components/ui/Select';
import { convertTestosterone, type TestosteroneUnit } from '../lib/calculators';

const UNITS: TestosteroneUnit[] = ['nmol/l', 'ng/dl', 'pg/ml', 'ng/ml'];

export function ConversionPage() {
  const [value, setValue] = useState('');
  const [from, setFrom] = useState<TestosteroneUnit>('nmol/l');
  const [to, setTo] = useState<TestosteroneUnit>('ng/dl');
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const convert = (): void => {
    const numeric = parseFloat(value);
    if (!Number.isFinite(numeric)) {
      setError('Enter a numeric value to convert.');
      setResult(null);
      return;
    }
    setError(null);
    const converted = convertTestosterone(numeric, from, to);
    setResult(`${numeric} ${from} of Testosterone is equal to ${converted.toFixed(2)} ${to}`);
  };

  return (
    <PageLayout>
      <article className="content-card">
        <h1 className="page-title">Testosterone Conversion Tool</h1>
        <p className="page-subtitle">
          Convert testosterone levels between nmol/l, ng/dl, pg/ml and ng/ml. Works for total or
          free testosterone.
        </p>

        <div className="calc-form">
          <div className="field">
            <label htmlFor="value">Value</label>
            <input
              id="value"
              type="number"
              step="any"
              value={value}
              onChange={(event) => setValue(event.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="from-unit">From unit</label>
            <Select
              id="from-unit"
              value={from}
              options={UNITS.map((unit) => ({ value: unit, label: unit }))}
              onChange={(value) => setFrom(value as TestosteroneUnit)}
            />
          </div>
          <div className="field">
            <label htmlFor="to-unit">To unit</label>
            <Select
              id="to-unit"
              value={to}
              options={UNITS.map((unit) => ({ value: unit, label: unit }))}
              onChange={(value) => setTo(value as TestosteroneUnit)}
            />
          </div>
          <div className="field">
            <button type="button" className="btn btn-primary" onClick={convert}>
              Convert
            </button>
          </div>
        </div>

        {error && (
          <div className="warning-box danger visible" role="alert">
            {error}
          </div>
        )}

        {result && (
          <div className="result-box visible" role="status">
            {result}
          </div>
        )}

        <div className="note-block">
          Conversion factors are the conventional molar-mass based factors used for testosterone
          (1 ng/dl ≈ 0.0347 nmol/l).
        </div>
      </article>
    </PageLayout>
  );
}
