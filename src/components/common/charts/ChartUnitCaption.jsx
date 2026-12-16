import { Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

import { chartMoneyUnit } from './hooks/chartValueFormat';

// ✅ واحد محور نمودار پولی («واحد: میلیون تومان») بالای نمودار، در جهت صفحه
const ChartUnitCaption = () => {
  const { t } = useTranslation();
  return (
    <Typography variant="caption" color="text.secondary" component="div" sx={{ px: 1, lineHeight: 1.6 }}>
      {t('واحد: {{unit}}', { unit: chartMoneyUnit() })}
    </Typography>
  );
};

export default ChartUnitCaption;
