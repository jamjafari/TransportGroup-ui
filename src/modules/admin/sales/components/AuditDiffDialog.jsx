import { useTranslation } from 'react-i18next';

import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';

import { formatDateTime } from '@/utils';

import { diffAudit } from '../utils/auditDiff';

// ✅ جزئیات یک ردیف AuditLog: مقدار قبل و بعد هر فیلد کنار هم؛ فیلدهای تغییرکرده پررنگ
const AuditDiffDialog = ({ entry, title, onClose }) => {
  const { t } = useTranslation();
  const diff = entry ? diffAudit(entry.beforeJson, entry.afterJson) : [];

  return (
    <Dialog open={!!entry} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>{t('جزئیات تغییر')}</DialogTitle>
      <DialogContent dividers>
        {entry && (
          <Stack spacing={2}>
            <Typography variant="body2" color="text.secondary">
              {formatDateTime(entry.createdAt)} — {entry.actorFullName || entry.actorUserName || '—'}
              {title ? ` — ${title}` : ''}
            </Typography>
            {entry.reason && <Alert severity="info">{entry.reason}</Alert>}
            {diff.length === 0 ? (
              <Typography variant="body2">{t('جزئیاتی برای این تغییر ثبت نشده است.')}</Typography>
            ) : (
              <Box sx={{ overflowX: 'auto' }}>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>{t('فیلد')}</TableCell>
                      <TableCell>{t('مقدار قبلی')}</TableCell>
                      <TableCell>{t('مقدار جدید')}</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {diff.map((r) => (
                      <TableRow key={r.field} sx={r.changed ? { bgcolor: 'action.selected' } : undefined}>
                        <TableCell sx={{ fontWeight: r.changed ? 700 : 400 }}>{r.field}</TableCell>
                        <TableCell dir="ltr" sx={{ wordBreak: 'break-all' }}>{r.before}</TableCell>
                        <TableCell dir="ltr" sx={{ wordBreak: 'break-all' }}>{r.after}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Box>
            )}
          </Stack>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>{t('بستن')}</Button>
      </DialogActions>
    </Dialog>
  );
};

export default AuditDiffDialog;
