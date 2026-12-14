import { useState } from 'react';
import { PageLayout } from '../components/Layout';
import { Select } from '../components/ui/Select';
import {
  calculateFreeTestosterone,
  type FreeTestosteroneResult,
  type TestosteroneUnit,
} from '../lib/calculators';

export function FreeTestosteronePage() {
  const [albumin, setAlbumin] = useState('4.6');
  const [albuminUnit, setAlbuminUnit] = useState<'g/dL' | 'g/L'>('g/dL');
  const [shbg, setShbg] = useState('30');
  const [testosterone, setTestosterone] = useState('');
  const [unit, setUnit] = useState<TestosteroneUnit>('ng/dl');
  const [result, setResult] = useState<FreeTestosteroneResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const calculate = (): void => {
    const outcome = calculateFreeTestosterone({
      albumin: parseFloat(albumin),
      albuminUnit,
      shbg: parseFloat(shbg),
      totalTestosterone: parseFloat(testosterone),
      testosteroneUnit: unit,
    });
    if (!outcome) {
      setError('Please fill in values for Albumin, SHBG, and Testosterone before calculating.');
      setResult(null);
      return;
    }
    setError(null);
    setResult(outcome);
  };

  return (
    <PageLayout>
      <article className="content-card">
        <h1 className="page-title">Free &amp; Bioavailable Testosterone Calculator</h1>
        <p className="page-subtitle">
          Estimate free and bioavailable testosterone from total testosterone, albumin and SHBG.
        </p>

        <div className="calc-form">
          <div className="field">
            <label htmlFor="albumin">Albumin</label>
            <div className="input-with-unit">
              <input
                id="albumin"
                type="number"
                step="any"
                value={albumin}
                onChange={(event) => setAlbumin(event.target.value)}
              />
              <div style={{ minWidth: 96 }}>
                <Select
                  ariaLabel="Albumin unit"
                  value={albuminUnit}
                  options={[
                    { value: 'g/dL', label: 'g/dL' },
                    { value: 'g/L', label: 'g/L' },
                  ]}
                  onChange={(value) => setAlbuminUnit(value as 'g/dL' | 'g/L')}
                />
              </div>
            </div>
          </div>

          <div className="field">
            <label htmlFor="shbg">SHBG (nmol/L)</label>
            <input
              id="shbg"
              type="number"
              step="any"
              value={shbg}
              onChange={(event) => setShbg(event.target.value)}
            />
          </div>

          <div className="field">
            <label htmlFor="testosterone">Total testosterone</label>
            <div className="input-with-unit">
              <input
                id="testosterone"
                type="number"
                step="any"
                value={testosterone}
                onChange={(event) => setTestosterone(event.target.value)}
              />
              <div style={{ minWidth: 96 }}>
                <Select
                  ariaLabel="Testosterone unit"
                  value={unit}
                  options={[
                    { value: 'ng/dl', label: 'ng/dl' },
                    { value: 'ng/ml', label: 'ng/ml' },
                    { value: 'nmol/l', label: 'nmol/l' },
                  ]}
                  onChange={(value) => setUnit(value as TestosteroneUnit)}
                />
              </div>
            </div>
          </div>

          <div className="field">
            <button type="button" className="btn btn-primary" onClick={calculate}>
              Calculate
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
            Your <strong>Free Testosterone</strong> is <strong>{result.free} {unit}</strong> (
            {result.freePercent}%)
            <br />
            Your <strong>Bioavailable Testosterone</strong> is {result.bioavailable} {unit}{' '}
            <strong>({result.bioavailablePercent}%)</strong>
          </div>
        )}

        <div className="note-block">
          Based on the law-of-mass-action binding model between testosterone, SHBG and albumin.
          Estimates only - not a substitute for a lab result.
        </div>
      </article>
    </PageLayout>
  );
}
