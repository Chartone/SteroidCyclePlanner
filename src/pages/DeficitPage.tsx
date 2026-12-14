import Highcharts from 'highcharts';
import HighchartsReact from 'highcharts-react-official';
import { useMemo, useState } from 'react';
import { PageLayout } from '../components/Layout';
import { Select } from '../components/ui/Select';
import { calculateDeficit, type DeficitResult } from '../lib/calculators';

const LBS_PER_KG = 2.20462;

export function DeficitPage() {
  const [unit, setUnit] = useState<'imperial' | 'metric'>('imperial');
  const [weight, setWeight] = useState('');
  const [tdee, setTdee] = useState('');
  const [currentBodyFat, setCurrentBodyFat] = useState('');
  const [targetBodyFat, setTargetBodyFat] = useState('');
  const [weeks, setWeeks] = useState('');
  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [result, setResult] = useState<DeficitResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const weightUnit = unit === 'imperial' ? 'lbs' : 'kg';

  const calculate = (): void => {
    const outcome = calculateDeficit({
      weight: parseFloat(weight),
      unit,
      tdee: parseFloat(tdee),
      currentBodyFat: parseFloat(currentBodyFat),
      targetBodyFat: parseFloat(targetBodyFat),
      weeks: parseFloat(weeks),
      gender,
    });
    if (!outcome) {
      setError('Please fill in all fields.');
      setResult(null);
      return;
    }
    setError(null);
    setResult(outcome);
    window.setTimeout(() => {
      document.getElementById('deficit-results')?.scrollIntoView({ behavior: 'smooth' });
    }, 50);
  };

  const chartOptions = useMemo<Highcharts.Options | null>(() => {
    if (!result) return null;
    const startWeight = unit === 'metric' ? result.weightLbs / LBS_PER_KG : result.weightLbs;
    const weeklyLoss = unit === 'metric' ? result.weeklyLoss / LBS_PER_KG : result.weeklyLoss;
    const weeksNum = parseFloat(weeks) || 0;
    const currentBf = parseFloat(currentBodyFat) || 0;
    const targetBf = parseFloat(targetBodyFat) || 0;

    const labels: string[] = [];
    const weightData: number[] = [];
    const bfData: number[] = [];
    for (let week = 0; week <= weeksNum; week++) {
      labels.push(`Week ${week}`);
      weightData.push(+(startWeight - weeklyLoss * week).toFixed(1));
      bfData.push(+(currentBf - (currentBf - targetBf) * (week / (weeksNum || 1))).toFixed(1));
    }

    return {
      chart: { type: 'line' },
      title: { text: 'Your Progress Projection' },
      xAxis: { categories: labels, title: { text: 'Weeks' } },
      yAxis: [
        { title: { text: `Weight (${weightUnit})` }, opposite: false },
        { title: { text: 'Body Fat %' }, opposite: true, gridLineWidth: 0 },
      ],
      tooltip: { shared: true },
      legend: { align: 'center', verticalAlign: 'top' },
      credits: { enabled: false },
      series: [
        { type: 'line', name: `Weight (${weightUnit})`, data: weightData, yAxis: 0, color: '#3498db' },
        { type: 'line', name: 'Body Fat %', data: bfData, yAxis: 1, color: '#e74c3c' },
      ],
    };
  }, [result, unit, weeks, currentBodyFat, targetBodyFat, weightUnit]);

  const saveResults = (): void => {
    if (!result) return;
    const payload = {
      date: new Date().toLocaleDateString(),
      weight: `${weight} ${weightUnit}`,
      tdee: `${tdee} cal`,
      currentBF: `${currentBodyFat}%`,
      targetBF: `${targetBodyFat}%`,
      weeks,
      dailyDeficit: `${Math.round(result.adjustedDeficit)} cal`,
      dailyCalories: `${Math.round(result.dailyCalories)} cal`,
      weeklyLoss: `${result.weeklyLoss.toFixed(2)} lbs`,
      protein: `${result.macros.protein}g`,
      carbs: `${result.macros.carbs}g`,
      fats: `${result.macros.fats}g`,
    };
    const dataUri = `data:application/json;charset=utf-8,${encodeURIComponent(JSON.stringify(payload, null, 2))}`;
    const link = document.createElement('a');
    link.setAttribute('href', dataUri);
    link.setAttribute('download', `deficit-plan-${new Date().toISOString().split('T')[0]}.json`);
    link.click();
  };

  const displayWeight = (lbs: number): string =>
    (unit === 'metric' ? lbs / LBS_PER_KG : lbs).toFixed(1);

  return (
    <PageLayout>
      <article className="content-card">
        <h1 className="page-title">TDEE Deficit Calculator for Fat Loss</h1>
        <p className="page-subtitle">Calculate your optimal calorie deficit for sustainable fat loss.</p>

        <div className="unit-toggle" role="group" aria-label="Weight unit">
          <button
            type="button"
            className={unit === 'imperial' ? 'active' : ''}
            onClick={() => setUnit('imperial')}
          >
            Imperial (lbs)
          </button>
          <button
            type="button"
            className={unit === 'metric' ? 'active' : ''}
            onClick={() => setUnit('metric')}
          >
            Metric (kg)
          </button>
        </div>

        <div className="calc-form">
          <div className="field">
            <label htmlFor="calc-weight">Current weight ({weightUnit})</label>
            <input id="calc-weight" type="number" step="0.1" value={weight} onChange={(event) => setWeight(event.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="calc-tdee">Your TDEE (calories/day)</label>
            <input id="calc-tdee" type="number" step="1" value={tdee} onChange={(event) => setTdee(event.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="calc-currentBF">Current body fat %</label>
            <input id="calc-currentBF" type="number" step="0.1" value={currentBodyFat} onChange={(event) => setCurrentBodyFat(event.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="calc-targetBF">Target body fat %</label>
            <input id="calc-targetBF" type="number" step="0.1" value={targetBodyFat} onChange={(event) => setTargetBodyFat(event.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="calc-weeks">Time frame (weeks)</label>
            <input id="calc-weeks" type="number" step="1" value={weeks} onChange={(event) => setWeeks(event.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="calc-gender">Biological sex</label>
            <Select
              id="calc-gender"
              value={gender}
              options={[
                { value: 'male', label: 'Male' },
                { value: 'female', label: 'Female' },
              ]}
              onChange={(value) => setGender(value as 'male' | 'female')}
            />
          </div>
          <div className="field">
            <button type="button" className="btn btn-primary" onClick={calculate}>
              Calculate My Deficit Plan
            </button>
          </div>
        </div>

        {error && (
          <div className="warning-box danger visible" role="alert">
            {error}
          </div>
        )}

        {result && (
          <section id="deficit-results">
            {result.warnings.length > 0 && (
              <div className={`warning-box visible${result.deficitPercent > 30 ? ' danger' : ''}`}>
                <strong>⚠️ Important considerations:</strong>
                <br />
                {result.warnings.join(' ')}
              </div>
            )}

            <h2 className="text-center">Your Personalized Fat Loss Plan</h2>

            <div className="result-grid">
              <div className="result-card">
                <h3>Daily Deficit</h3>
                <div className="value">{Math.round(result.adjustedDeficit)}</div>
                <div className="unit">calories/day</div>
              </div>
              <div className="result-card">
                <h3>Daily Calories</h3>
                <div className="value">{Math.round(result.dailyCalories)}</div>
                <div className="unit">calories/day</div>
              </div>
              <div className="result-card">
                <h3>Total Fat Loss</h3>
                <div className="value">{displayWeight(result.totalWeightLoss)}</div>
                <div className="unit">{weightUnit}</div>
              </div>
              <div className="result-card">
                <h3>Weekly Loss Rate</h3>
                <div className="value">{(unit === 'metric' ? result.weeklyLoss / LBS_PER_KG : result.weeklyLoss).toFixed(2)}</div>
                <div className="unit">{weightUnit}/week</div>
              </div>
              <div className="result-card">
                <h3>End Weight</h3>
                <div className="value">{displayWeight(result.targetWeight)}</div>
                <div className="unit">{weightUnit}</div>
              </div>
              <div className="result-card">
                <h3>Lean Mass Retained</h3>
                <div className="value">{displayWeight(result.currentLeanMass)}</div>
                <div className="unit">{weightUnit}</div>
              </div>
            </div>

            {chartOptions && (
              <div className="calc-chart">
                <HighchartsReact highcharts={Highcharts} options={chartOptions} />
              </div>
            )}

            <h2 className="text-center">Recommended Macros</h2>
            <p className="text-center small">Based on a high protein diet for muscle retention.</p>
            <div className="macros-grid">
              <div className="macro-card">
                <h3 style={{ color: '#1f6aa5' }}>Protein</h3>
                <div className="value">{result.macros.protein}</div>
                <div className="unit">grams/day</div>
              </div>
              <div className="macro-card">
                <h3 style={{ color: '#b03a2e' }}>Carbs</h3>
                <div className="value">{result.macros.carbs}</div>
                <div className="unit">grams/day</div>
              </div>
              <div className="macro-card">
                <h3 style={{ color: '#9a6200' }}>Fats</h3>
                <div className="value">{result.macros.fats}</div>
                <div className="unit">grams/day</div>
              </div>
            </div>

            <div className="btn-row" style={{ justifyContent: 'center' }}>
              <button type="button" className="btn btn-success" onClick={saveResults}>
                Save Results
              </button>
              <button type="button" className="btn btn-ghost" onClick={() => window.print()}>
                Print Plan
              </button>
            </div>
          </section>
        )}
      </article>
    </PageLayout>
  );
}
