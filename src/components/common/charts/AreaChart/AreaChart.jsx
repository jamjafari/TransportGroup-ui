import React, { memo, useMemo } from 'react';

import { Box } from '@mui/material';
import LtrScope from '@/components/common/utility/LtrScope';

import {
  ResponsiveContainer,
  AreaChart as RechartsAreaChart,
  Area,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from 'recharts';

import { AreaChartPropTypes, AreaChartDefaultProps } from './AreaChart.types';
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

const AreaChart = ({
  categories,

  series,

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
  // console.log('categories in v u ch', categories);

  // console.log('series', series);

  // console.log('height', height);
  return (
    <>
    {keys.size > 0 && <ChartUnitCaption />}
    <LtrScope width="100%" height={380}>
      <ResponsiveContainer width="100%" height="100%">
        <RechartsAreaChart data={chartData}>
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
              contentStyle={{
                fontSize: 14,
                fontWeight: 400,
                direction: direction.textDirection,
              }}
              labelStyle={{ fontSize: 14 }}
              itemStyle={{ fontSize: 14 }}
            />
          )}

          {legend && (
            <Legend
              wrapperStyle={{
                fontSize: 16,
                fontWeight: 400,
                direction: direction.textDirection,
              }}
            />
          )}

          {series.map((item, index) => (
            <Area
              key={item.name}

              type="monotone"

              dataKey={item.name}

              name={label(item.name)}

              stroke={
                item.color || DEFAULT_COLORS[index % DEFAULT_COLORS.length]
              }

              fill={item.color || DEFAULT_COLORS[index % DEFAULT_COLORS.length]}

              fillOpacity={0.25}

              strokeWidth={2}
            />
          ))}
        </RechartsAreaChart>
      </ResponsiveContainer>
    </LtrScope>
    </>
  );
};

AreaChart.propTypes = AreaChartPropTypes;

AreaChart.defaultProps = AreaChartDefaultProps;

export default memo(AreaChart);
