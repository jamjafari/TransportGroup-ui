import React, { memo, useMemo } from 'react';

import { Box } from '@mui/material';
import LtrScope from '@/components/common/utility/LtrScope';

import {
  ResponsiveContainer,
  BarChart as RechartsBarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';

import { BarChartPropTypes, BarChartDefaultProps } from './BarChart.types';
import useChartLabel from '../hooks/useChartLabel';
import useChartDirection from '../hooks/useChartDirection';
import { chartTickFormatter, moneyKeys, tooltipFormatter } from '../hooks/chartValueFormat';
import ChartUnitCaption from '../ChartUnitCaption';

const DEFAULT_COLORS = [
  '#1976d2',

  '#2e7d32',

  '#ed6c02',

  '#9c27b0',

  '#d32f2f',

  '#0288d1',
];

const BarChart = ({
  categories = [],

  series = [],

  height,

  grid,

  legend,

  tooltip,

  // مبالغ: محور و راهنما با ضریب واحد پول (پیش‌فرض میلیون تومان) و گرد؛ یا روی هر سری { money: true }
  money = false,
}) => {
  const label = useChartLabel();
  const direction = useChartDirection();
  const keys = useMemo(() => moneyKeys(series, money), [series, money]);
  const formatter = useMemo(() => tooltipFormatter(keys), [keys]);

  const chartData = useMemo(
    () =>
      categories
        .map((category, index) => {
          const row = {
            category,
          };

          series.forEach((item) => {
            row[item.name] = item.data[index];
          });

          return row;
        })
        .reverse(),
    [categories, series],
  );

  return (
    <>
    {keys.size > 0 && <ChartUnitCaption />}
    <LtrScope width="100%" height={380}>
      <ResponsiveContainer width="100%" height="100%">
        <RechartsBarChart data={chartData}>
          {grid && <CartesianGrid strokeDasharray="3 3" />}

          <XAxis
            dataKey="category"
            interval={2}
            tick={{ fontSize: 16, fontWeight: 400 }}
            tickFormatter={label}
            reversed={direction.xReversed}
          />

          <YAxis
            tick={{ fontSize: 16, fontWeight: 400 }}
            orientation={direction.yOrientation}
            tickFormatter={chartTickFormatter(keys.size > 0)}
          />

          {tooltip && (
            <Tooltip
              labelFormatter={label}
              formatter={formatter}
              contentStyle={{ direction: direction.textDirection }}
            />
          )}

          {legend && (
            <Legend wrapperStyle={{ direction: direction.textDirection }} />
          )}

          {series.map((item, index) => (
            <Bar
              key={item.name}

              dataKey={item.name}

              name={label(item.name)}

              fill={item.color || DEFAULT_COLORS[index % DEFAULT_COLORS.length]}

              radius={[6, 6, 0, 0]}
            />
          ))}
        </RechartsBarChart>
      </ResponsiveContainer>
    </LtrScope>
    </>
  );
};

BarChart.propTypes = BarChartPropTypes;

BarChart.defaultProps = BarChartDefaultProps;

export default memo(BarChart);
