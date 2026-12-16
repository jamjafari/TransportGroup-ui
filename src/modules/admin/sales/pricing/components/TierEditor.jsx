import { useTranslation } from 'react-i18next';

import { Alert, Box, Button, IconButton, Stack, Table, TableBody, TableCell, TableHead, TableRow, TextField, Tooltip, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';

import { currencyName } from '@/utils';

import { quoteTierPrice, tierLabel } from '../pricingLabels';

// ✅ ویرایشگر پله‌های قیمت: از خودرو، تا خودرو (خالی = بدون سقف)، نرخ ماهانه‌ی هر خودرو در همین بازه
const TierEditor = ({ tiers, onChange, disabled = false }) => {
  const { t } = useTranslation();

  const update = (index, patch) => onChange(tiers.map((tier, i) => (i === index ? { ...tier, ...patch } : tier)));
  const add = () => {
    const last = tiers[tiers.length - 1];
    const from = last?.toVehicle != null ? last.toVehicle + 1 : (tiers.length ? '—' : 1);
    onChange([...tiers, { fromVehicle: typeof from === 'number' ? from : 1, toVehicle: null, unitPrice: '' }]);
  };
  const remove = (index) => onChange(tiers.filter((_, i) => i !== index));

  return (
    <Stack spacing={1}>
      <Box sx={{ overflowX: 'auto' }}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>{t('از خودرو')}</TableCell>
              <TableCell>{t('تا خودرو (خالی: بدون سقف)')}</TableCell>
              <TableCell>{t('نرخ ماهانه‌ی هر خودرو ({{unit}})', { unit: currencyName() })}</TableCell>
              <TableCell>{t('نمونه')}</TableCell>
              {!disabled && <TableCell width={48} />}
            </TableRow>
          </TableHead>
          <TableBody>
            {tiers.map((tier, index) => (
              <TableRow key={index}>
                <TableCell width={110}>
                  <TextField size="small" type="number" value={tier.fromVehicle} disabled={disabled}
                    onChange={(e) => update(index, { fromVehicle: Number(e.target.value) })}
                    slotProps={{ htmlInput: { min: 1, step: 1 } }} />
                </TableCell>
                <TableCell width={130}>
                  <TextField size="small" type="number" value={tier.toVehicle ?? ''} disabled={disabled}
                    onChange={(e) => update(index, { toVehicle: e.target.value === '' ? null : Number(e.target.value) })}
                    slotProps={{ htmlInput: { min: tier.fromVehicle, step: 1 } }} />
                </TableCell>
                <TableCell width={170}>
                  <TextField size="small" type="number" value={tier.unitPrice} disabled={disabled}
                    onChange={(e) => update(index, { unitPrice: e.target.value })} slotProps={{ htmlInput: { min: 0, step: 1 } }} />
                </TableCell>
                <TableCell>
                  <Typography variant="caption" color="text.secondary">
                    {t(tierLabel(tier, t))} ⇐ {quoteTierPrice(tier, t)}
                  </Typography>
                </TableCell>
                {!disabled && (
                  <TableCell>
                    <Tooltip title={t('حذف پله')}>
                      <IconButton size="small" onClick={() => remove(index)} disabled={tiers.length <= 1} aria-label={t('حذف پله')}>
                        <DeleteOutlineIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                )}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Box>
      {!disabled && tiers.length < 20 && (
        <Box>
          <Button size="small" startIcon={<AddIcon />} onClick={add}>
            {t('افزودن پله')}
          </Button>
        </Box>
      )}
      {tiers.some((x) => x.toVehicle == null) && (
        <Alert severity="info">{t('پله‌ی بدون سقف باید آخرین پله باشد. برای خودروهای بیشتر از آخرین سقف، همین نرخ اعمال می‌شود.')}</Alert>
      )}
    </Stack>
  );
};

export default TierEditor;
