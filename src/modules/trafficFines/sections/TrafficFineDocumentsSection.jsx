import { memo, useState } from 'react';
import { Box, Grid, IconButton, List, ListItem, ListItemText, Stack, Typography } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import VisibilityIcon from '@mui/icons-material/Visibility';

import { AppButton, AppFileUpload, AppFormSection, AppJalaliDatePicker, AppSelectform } from '@/components';
import AttachmentPreviewDialog from '@/components/common/attachments/AttachmentPreviewDialog';
import { ATTACHMENT_OWNER_TYPE } from '@/constants/attachmentTypes';
import useAttachments from '@/hooks/useAttachments';
import i18n from '@/i18n';
import { formatJalaliDate } from '@/utils';

import { fineAttachmentCategoryOptions } from '../constants';

const emptyDraft = { category: '', issueDate: null, expiryDate: null, file: null };

// ✅ تصویر قبض، رسید پرداخت یا مدارک اعتراض
const TrafficFineDocumentsSection = ({ fineId }) => {
  const { attachments, loading, addAttachment, removeAttachment } = useAttachments(ATTACHMENT_OWNER_TYPE.TRAFFIC_FINE, fineId);
  const [draft, setDraft] = useState(emptyDraft);
  const [submitting, setSubmitting] = useState(false);
  const [previewItem, setPreviewItem] = useState(null);

  const handleAdd = async () => {
    if (!draft.file || draft.category === '') return;
    setSubmitting(true);
    try {
      await addAttachment(draft);
      setDraft(emptyDraft);
    } finally {
      setSubmitting(false);
    }
  };

  const categoryLabel = (value) => fineAttachmentCategoryOptions.find((o) => o.value === value)?.label ?? '';

  return (
    <AppFormSection title="مدارک جریمه">
      <Grid container spacing={2} alignItems="flex-end">
        <Grid size={{ xs: 12, md: 4 }}>
          <AppSelectform
            fullWidth
            label="نوع مدرک"
            value={draft.category}
            options={fineAttachmentCategoryOptions}
            onChange={(value) => setDraft((prev) => ({ ...prev, category: value }))}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <AppJalaliDatePicker
            label="تاریخ صدور"
            value={draft.issueDate}
            onChange={(value) => setDraft((prev) => ({ ...prev, issueDate: value }))}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <AppFileUpload
            label="فایل"
            value={draft.file}
            onChange={(event) => setDraft((prev) => ({ ...prev, file: event.target.files?.[0] ?? null }))}
          />
        </Grid>
      </Grid>

      <Box mt={2}>
        <AppButton onClick={handleAdd} disabled={submitting || !draft.file || draft.category === ''} labelKey="افزودن مدرک" />
      </Box>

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
            <ListItemText
              primary={item.originalFileName}
              secondary={i18n.t('{{category}} — صدور: {{date}}', {
                category: i18n.t(categoryLabel(item.category)),
                date: formatJalaliDate(item.issueDate),
              })}
            />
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

export default memo(TrafficFineDocumentsSection);
