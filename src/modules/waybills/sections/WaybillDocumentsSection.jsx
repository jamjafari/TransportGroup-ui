import { memo, useState } from 'react';
import { Box, IconButton, List, ListItem, ListItemText, Stack, Typography } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import VisibilityIcon from '@mui/icons-material/Visibility';

import { AppButton, AppFileUpload, AppFormSection } from '@/components';
import AttachmentPreviewDialog from '@/components/common/attachments/AttachmentPreviewDialog';
import { ATTACHMENT_OWNER_TYPE } from '@/constants/attachmentTypes';
import useAttachments from '@/hooks/useAttachments';
import i18n from '@/i18n';
import { formatJalaliDate } from '@/utils';

// AttachmentCategory.Waybill در سرور
const WAYBILL_CATEGORY = 6;

// ✅ تصویر یا PDF بارنامه (و رسید تحویل)
const WaybillDocumentsSection = ({ waybillId }) => {
  const { attachments, loading, addAttachment, removeAttachment } = useAttachments(ATTACHMENT_OWNER_TYPE.WAYBILL, waybillId);
  const [file, setFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [previewItem, setPreviewItem] = useState(null);

  const handleAdd = async () => {
    if (!file) return;
    setSubmitting(true);
    try {
      await addAttachment({ category: WAYBILL_CATEGORY, issueDate: null, expiryDate: null, file });
      setFile(null);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppFormSection title="مدارک بارنامه">
      <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} alignItems={{ md: 'flex-end' }}>
        <Box sx={{ flex: 1 }}>
          <AppFileUpload label="فایل بارنامه (عکس یا PDF)" value={file} onChange={(event) => setFile(event.target.files?.[0] ?? null)} />
        </Box>
        <AppButton onClick={handleAdd} disabled={submitting || !file} labelKey="افزودن سند" />
      </Stack>

      <List sx={{ mt: 2 }}>
        {attachments.map((item) => (
          <ListItem
            key={item.id}
            secondaryAction={
              <Stack direction="row" spacing={0.5}>
                <IconButton onClick={() => setPreviewItem(item)} aria-label={i18n.t('پیش‌نمایش فایل')} title={i18n.t('پیش‌نمایش فایل')}>
                  <VisibilityIcon />
                </IconButton>
                <IconButton edge="end" onClick={() => removeAttachment(item.id)} aria-label={i18n.t('حذف')}>
                  <DeleteIcon />
                </IconButton>
              </Stack>
            }
          >
            <ListItemText primary={item.originalFileName} secondary={formatJalaliDate(item.createdAt ?? item.issueDate)} />
          </ListItem>
        ))}
        {!loading && attachments.length === 0 && (
          <Typography variant="body2" color="text.secondary">
            {i18n.t('هیچ مدرکی ثبت نشده است.')}
          </Typography>
        )}
      </List>

      <AttachmentPreviewDialog open={Boolean(previewItem)} onClose={() => setPreviewItem(null)} attachment={previewItem} />
    </AppFormSection>
  );
};

export default memo(WaybillDocumentsSection);
