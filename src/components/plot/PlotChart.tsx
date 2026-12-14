import Highcharts from 'highcharts';
import HighchartsReact from 'highcharts-react-official';
import 'highcharts/modules/exporting';
import 'highcharts/modules/export-data';
import { useMemo } from 'react';
import type { PlotSeries } from '../../lib/pk';

interface PlotChartProps {
  series: PlotSeries[];
  startDate: Date;
}

export function PlotChart({ series, startDate }: PlotChartProps) {
  const options = useMemo<Highcharts.Options>(
    () => ({
      chart: {
        type: 'areaspline',
        panning: { enabled: true, type: 'x' },
        panKey: 'shift',
      },
      title: { text: 'Compound Concentration Estimate' },
      xAxis: {
        type: 'datetime',
        minRange: 1,
        min: startDate.getTime(),
        title: { text: 'Date' },
      },
      yAxis: { title: { text: 'Concentration (ng/dL)' } },
      credits: {
        enabled: true,
        text: 'steroidplotter.com',
        href: 'https://steroidplotter.com/',
      },
      tooltip: {
        shared: true,
        xDateFormat: '%b %e, %Y %H:%M',
      },
      plotOptions: {
        areaspline: {
          marker: { enabled: false },
          lineWidth: 2,
          fillOpacity: 0.12,
        },
      },
      exporting: { enabled: true },
      navigation: { buttonOptions: { enabled: true } },
      series: series.map((item) => ({
        type: 'areaspline',
        name: item.name,
        data: item.data,
      })),
    }),
    [series, startDate],
  );

  return (
    <div className="chart-card">
      <HighchartsReact highcharts={Highcharts} options={options} />
    </div>
  );
}
