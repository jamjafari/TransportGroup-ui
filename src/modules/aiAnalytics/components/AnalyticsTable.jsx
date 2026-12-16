import { memo } from 'react';
import { useTranslation } from 'react-i18next';

import { Card, CardHeader, Divider, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from '@mui/material';

import { formatNumber } from '@/utils';

// ✅ جدول ساده‌ی نتایج تحلیل. columns: [{ key, label, numeric, digits, render(row) }]
const AnalyticsTable = ({ title, columns = [], rows = [], emptyText = 'داده‌ای وجود ندارد.', maxRows = 15 }) => {
  const { t } = useTranslation();

  const cell = (row, col) => {
    if (col.render) return col.render(row);
    const value = row[col.key];
    if (value === null || value === undefined) return '—';
    return col.numeric ? formatNumber(value, { maximumFractionDigits: col.digits ?? 0 }) : value;
  };

  return (
    <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider' }}>
      {title && <CardHeader title={<Typography variant="cardTitle">{t(title)}</Typography>} />}
      <Divider />
      <TableContainer sx={{ overflowX: 'auto' }}>
        <Table size="small">
          <TableHead>
            <TableRow>
              {columns.map((col) => (
                <TableCell key={col.key} align={col.numeric ? 'right' : 'left'}>
                  {t(col.label)}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={columns.length}>
                  <Typography variant="body2" color="text.secondary">
                    {t(emptyText)}
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              rows.slice(0, maxRows).map((row, index) => (
                <TableRow key={index} hover>
                  {columns.map((col) => (
                    <TableCell key={col.key} align={col.numeric ? 'right' : 'left'}>
                      {cell(row, col)}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Card>
  );
};

export default memo(AnalyticsTable);
