import { memo } from 'react';
import { useTranslation } from 'react-i18next';

import {
  Alert,
  Chip,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';

import { ENTITY_TITLES } from '../constants';

// ✅ مرحله‌ی ۵: روابط پیشنهادی بین فایل‌ها (با کلیدهای تجاری مثل پلاک و کد پرسنلی)
const RelationshipsStep = ({ relationships }) => {
  const { t } = useTranslation();

  if (!relationships?.length) {
    return (
      <Alert severity="info">
        {t('برگه‌های انتخاب‌شده به رکورد دیگری وابسته نیستند (مثلاً خودروها یا رانندگان)؛ رابطه‌ای برای بررسی وجود ندارد.')}
      </Alert>
    );
  }

  const problems = relationships.some((r) => r.unresolved > 0 || r.ambiguous > 0);

  return (
    <Stack spacing={2}>
      <Typography variant="body2" color="text.secondary">
        {t('رکوردهای وابسته با شناسه‌های تجاری به رکوردهای موجود یا ردیف‌های فایل‌های همین ورود متصل می‌شوند. اگر رکورد مرتبط به‌طور یکتا پیدا نشود، هیچ رابطه‌ای حدسی ساخته نمی‌شود و ردیف «نیاز به بررسی» می‌شود.')}
      </Typography>

      {problems && (
        <Alert severity="warning">
          {t('برخی ردیف‌ها رکورد مرتبط ندارند یا بیش از یک رکورد با آن‌ها مطابق است. جزئیات را در پیش‌نمایش ببینید.')}
        </Alert>
      )}

      <TableContainer sx={{ border: 1, borderColor: 'divider', borderRadius: 1 }}>
        <Table size="small">
          <TableHead>
            <TableRow>
              {['برگه', 'فیلد', 'مرتبط با', 'منبع‌ها', 'رکورد موجود', 'همین ورود', 'پیدا نشد', 'مبهم'].map((h) => (
                <TableCell key={h} sx={{ fontWeight: 700, bgcolor: 'surface.gridHeader', whiteSpace: 'nowrap' }}>
                  {t(h)}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {relationships.map((r) => (
              <TableRow key={`${r.sheetKey}:${r.field}`}>
                <TableCell>
                  <bdi>{r.sheetLabel}</bdi>
                </TableCell>
                <TableCell>{r.fieldTitle}</TableCell>
                <TableCell>{t(ENTITY_TITLES[r.targetEntityType])}</TableCell>
                <TableCell sx={{ maxWidth: 260 }}>
                  {r.targets.map((target) => (
                    <Typography key={target} variant="caption" display="block">
                      <bdi>{target}</bdi>
                    </Typography>
                  ))}
                </TableCell>
                <TableCell>{r.resolvedExisting}</TableCell>
                <TableCell>{r.resolvedInImport}</TableCell>
                <TableCell>{r.unresolved > 0 ? <Chip size="small" color="error" label={r.unresolved} /> : 0}</TableCell>
                <TableCell>{r.ambiguous > 0 ? <Chip size="small" color="warning" label={r.ambiguous} /> : 0}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Stack>
  );
};

export default memo(RelationshipsStep);
