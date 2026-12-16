import { memo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Fab, Tooltip, useMediaQuery } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import KeyboardVoiceIcon from '@mui/icons-material/KeyboardVoice';

import VoiceHelpDialog from './VoiceHelpDialog';

// ✅ دکمه‌ی شناور «راهنمای صوتی» کنار سایر دکمه‌های پایین صفحه (جایگاه را MainLayout می‌دهد).
// برای همه‌ی کاربران وارد شده نمایش داده می‌شود؛ موضوعات بر اساس مجوز فیلتر می‌شوند.
const VoiceHelpFab = () => {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const label = t('راهنمای صوتی');
  // در موبایل فقط آیکن، تا کنار دکمه‌های دیگر جا شود
  const compact = useMediaQuery(useTheme().breakpoints.down('sm'));

  return (
    <>
      <Tooltip title={label}>
        <Fab
          variant={compact ? 'circular' : 'extended'}
          color="info"
          onClick={() => setOpen(true)}
          aria-label={label}
          sx={{ gap: 1 }}
        >
          <KeyboardVoiceIcon />
          {!compact && label}
        </Fab>
      </Tooltip>
      {open && <VoiceHelpDialog open={open} onClose={() => setOpen(false)} />}
    </>
  );
};

export default memo(VoiceHelpFab);
