import { memo, useState } from "react";

import Grid from "@mui/material/Grid";
import Box from "@mui/material/Box";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemText from "@mui/material/ListItemText";
import IconButton from "@mui/material/IconButton";
import Typography from "@mui/material/Typography";
import DeleteIcon from "@mui/icons-material/Delete";
import VisibilityIcon from "@mui/icons-material/Visibility";
import Stack from "@mui/material/Stack";

import {
  AppFormSection,
  AppSelectform,
  AppJalaliDatePicker,
  AppFileUpload,
  AppButton,
} from "@/components";
import { formatJalaliDate } from "@/utils";

import { insuranceTypeOptions } from "../constants";
import useAttachments from "@/hooks/useAttachments";
import { ATTACHMENT_OWNER_TYPE } from "@/constants/attachmentTypes";
import i18n from '@/i18n';
import AttachmentPreviewDialog from "@/components/common/attachments/AttachmentPreviewDialog";

const emptyDraft = {
  category: "",
  issueDate: null,
  expiryDate: null,
  file: null,
};

const InsuranceDocumentsSection = ({ insuranceId }) => {
  const { attachments, loading, addAttachment, removeAttachment } =
    useAttachments(ATTACHMENT_OWNER_TYPE.INSURANCE, insuranceId);
  const [draft, setDraft] = useState(emptyDraft);
  const [submitting, setSubmitting] = useState(false);
  const [previewItem, setPreviewItem] = useState(null);

  if (!insuranceId) {
    return null;
  }

  const handleFileChange = (event) => {
    setDraft((prev) => ({ ...prev, file: event.target.files?.[0] ?? null }));
  };

  const handleAdd = async () => {
    if (!draft.file || !draft.category) return;

    setSubmitting(true);

    try {
      await addAttachment(draft);
      setDraft(emptyDraft);
    } finally {
      setSubmitting(false);
    }
  };

  const categoryLabel = (value) =>
    insuranceTypeOptions.find((option) => option.value === value)?.label ?? "";

  return (
    <AppFormSection title="مدارک بیمه">
      <Grid container spacing={2} alignItems="flex-end">
        <Grid size={{ xs: 12, md: 4 }}>
          <AppSelectform
            fullWidth
            label="نوع مدرک"
            name="category"
            value={draft.category}
            options={insuranceTypeOptions}
            onChange={(value) =>
              setDraft((prev) => ({ ...prev, category: value }))
            }
          />
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <AppJalaliDatePicker
            label="تاریخ صدور"
            value={draft.issueDate}
            onChange={(value) =>
              setDraft((prev) => ({ ...prev, issueDate: value }))
            }
          />
        </Grid>

        <Grid size={{ xs: 12, md: 3 }}>
          <AppJalaliDatePicker
            label="تاریخ انقضا"
            value={draft.expiryDate}
            onChange={(value) =>
              setDraft((prev) => ({ ...prev, expiryDate: value }))
            }
          />
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <AppFileUpload
            label="فایل"
            value={draft.file}
            onChange={handleFileChange}
          />
        </Grid>
      </Grid>

      <Box mt={2}>
        <AppButton
          onClick={handleAdd}
          disabled={submitting || !draft.file || !draft.category}
          labelKey="افزودن مدرک"
        />
      </Box>

      <List sx={{ mt: 2 }}>
        {attachments.map((item) => (
          <ListItem
            key={item.id}
            secondaryAction={
              <Stack direction="row" spacing={0.5}>
                {/* ✅ مشاهده‌ی سند (مثلاً سندی که دستیار هوش مصنوعی ثبت کرده) */}
                <IconButton
                  onClick={() => setPreviewItem(item)}
                  aria-label={i18n.t('پیش‌نمایش فایل')}
                  title={i18n.t('پیش‌نمایش فایل')}
                >
                  <VisibilityIcon />
                </IconButton>
                <IconButton edge="end" onClick={() => removeAttachment(item.id)}>
                  <DeleteIcon />
                </IconButton>
              </Stack>
            }
          >
            <ListItemText
              primary={item.originalFileName}
              secondary={i18n.t('{{category}} — انقضاء: {{date}}', { category: i18n.t(categoryLabel(item.category)), date: item.expiryDate ? formatJalaliDate(item.expiryDate) : "—" })}
            />
          </ListItem>
        ))}

        {!loading && attachments.length === 0 && (
          <Typography variant="body2" color="text.secondary">
            {i18n.t('هیچ مدرکی ثبت نشده است.')}
          </Typography>
        )}
      </List>

      <AttachmentPreviewDialog
        open={Boolean(previewItem)}
        onClose={() => setPreviewItem(null)}
        attachment={previewItem}
      />
    </AppFormSection>
  );
};

export default memo(InsuranceDocumentsSection);
