import { memo } from 'react';
import { useTranslation } from 'react-i18next';

import {
  Box, Button, IconButton, MenuItem, Table, TableBody, TableCell, TableContainer, TableFooter, TableHead, TableRow,
  TextField, Tooltip, Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';

import { currencyName, formatMoneyExact } from '@/utils';

import { guessCategory, invoiceTotal, ITEM_CATEGORIES, lineTotal } from '../utils/invoiceSpeech';

// ✅ جدول ریز اقلام فاکتور خرید (نام، دسته، تعداد، واحد، قیمت واحد، جمع ردیف). مبلغ‌ها تومانِ دقیق (نه با ضریب).
const EMPTY = { name: '', category: 'Other', quantity: 1, unit: '', unitPrice: '' };

const ExpenseItemsEditor = ({ items, onChange, disabled = false, dense = false }) => {
  const { t } = useTranslation();

  const update = (index, patch) => onChange(items.map((item, i) => {
    if (i !== index) return item;
    const next = { ...item, ...patch };
    // دسته از نام حدس زده می‌شود تا وقتی کاربر خودش دسته را عوض نکرده
    if (patch.name !== undefined && !item.categoryTouched) next.category = guessCategory(patch.name);
    return next;
  }));
  const remove = (index) => onChange(items.filter((_, i) => i !== index));
  const add = () => onChange([...items, { ...EMPTY }]);

  const cell = { py: dense ? 0.5 : 1, px: 1 };

  return (
    <Box>
      <TableContainer sx={{ border: 1, borderColor: 'divider', borderRadius: 1 }}>
        <Table size="small" aria-label={t('ریز اقلام فاکتور')}>
          <TableHead>
            <TableRow>
              <TableCell sx={cell} width={36}>#</TableCell>
              <TableCell sx={{ ...cell, minWidth: 180 }}>{t('شرح کالا / خدمت')}</TableCell>
              <TableCell sx={{ ...cell, minWidth: 150 }}>{t('دسته')}</TableCell>
              <TableCell sx={{ ...cell, width: 90 }}>{t('تعداد')}</TableCell>
              <TableCell sx={{ ...cell, width: 90 }}>{t('واحد')}</TableCell>
              <TableCell sx={{ ...cell, minWidth: 140 }}>{t('قیمت واحد ({{unit}})', { unit: currencyName() })}</TableCell>
              <TableCell sx={{ ...cell, minWidth: 130 }}>{t('جمع ردیف')}</TableCell>
              <TableCell sx={cell} width={44} />
            </TableRow>
          </TableHead>
          <TableBody>
            {items.length === 0 && (
              <TableRow>
                <TableCell colSpan={8} sx={{ ...cell, color: 'text.secondary', textAlign: 'center' }}>
                  {t('هنوز ردیفی وارد نشده است؛ ردیف اضافه کنید یا با صدا / چت بگویید.')}
                </TableCell>
              </TableRow>
            )}
            {items.map((item, index) => (
              <TableRow key={index}>
                <TableCell sx={cell}>{index + 1}</TableCell>
                <TableCell sx={cell}>
                  <TextField size="small" fullWidth value={item.name} disabled={disabled}
                    inputProps={{ 'aria-label': t('شرح کالا / خدمت'), maxLength: 200 }}
                    onChange={(e) => update(index, { name: e.target.value })} />
                </TableCell>
                <TableCell sx={cell}>
                  <TextField select size="small" fullWidth value={item.category || 'Other'} disabled={disabled}
                    inputProps={{ 'aria-label': t('دسته') }}
                    onChange={(e) => update(index, { category: e.target.value, categoryTouched: true })}>
                    {ITEM_CATEGORIES.map((c) => <MenuItem key={c.value} value={c.value}>{t(c.label)}</MenuItem>)}
                  </TextField>
                </TableCell>
                <TableCell sx={cell}>
                  <TextField size="small" type="number" value={item.quantity} disabled={disabled}
                    inputProps={{ 'aria-label': t('تعداد'), min: 0, step: 'any' }}
                    onChange={(e) => update(index, { quantity: e.target.value })} />
                </TableCell>
                <TableCell sx={cell}>
                  <TextField size="small" value={item.unit ?? ''} disabled={disabled} placeholder={t('عدد')}
                    inputProps={{ 'aria-label': t('واحد'), maxLength: 30 }}
                    onChange={(e) => update(index, { unit: e.target.value })} />
                </TableCell>
                <TableCell sx={cell}>
                  <TextField size="small" type="number" fullWidth value={item.unitPrice} disabled={disabled}
                    inputProps={{ 'aria-label': t('قیمت واحد ({{unit}})', { unit: currencyName() }), min: 0 }}
                    onChange={(e) => update(index, { unitPrice: e.target.value })} />
                </TableCell>
                <TableCell sx={{ ...cell, whiteSpace: 'nowrap' }}>{formatMoneyExact(lineTotal(item))}</TableCell>
                <TableCell sx={cell}>
                  <Tooltip title={t('حذف ردیف')}>
                    <span>
                      <IconButton size="small" color="error" disabled={disabled} onClick={() => remove(index)}
                        aria-label={t('حذف ردیف {{n}}', { n: index + 1 })}>
                        <DeleteOutlineIcon fontSize="small" />
                      </IconButton>
                    </span>
                  </Tooltip>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
          <TableFooter>
            <TableRow>
              <TableCell colSpan={6} sx={cell}>
                <Typography variant="subtitle2" fontWeight={700}>{t('جمع فاکتور')}</Typography>
              </TableCell>
              <TableCell colSpan={2} sx={{ ...cell, whiteSpace: 'nowrap' }}>
                <Typography variant="subtitle2" fontWeight={700}>{formatMoneyExact(invoiceTotal(items))}</Typography>
              </TableCell>
            </TableRow>
          </TableFooter>
        </Table>
      </TableContainer>
      <Button size="small" startIcon={<AddIcon />} onClick={add} disabled={disabled} sx={{ mt: 1 }}>
        {t('افزودن ردیف')}
      </Button>
    </Box>
  );
};

export default memo(ExpenseItemsEditor);
