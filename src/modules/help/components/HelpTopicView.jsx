import { memo } from 'react';
import { Box, Chip, Divider, Stack, Typography } from '@mui/material';
import SmartButtonIcon from '@mui/icons-material/SmartButton';
import EditNoteIcon from '@mui/icons-material/EditNote';
import ViewColumnIcon from '@mui/icons-material/ViewColumn';
import TabIcon from '@mui/icons-material/Tab';
import FormatListNumberedIcon from '@mui/icons-material/FormatListNumbered';
import LightbulbIcon from '@mui/icons-material/Lightbulb';

import Highlight from './Highlight';

const KIND_ICONS = {
  buttons: SmartButtonIcon,
  fields: EditNoteIcon,
  columns: ViewColumnIcon,
  tabs: TabIcon,
  steps: FormatListNumberedIcon,
  tips: LightbulbIcon,
};

const tr = (value, lang) => (value && typeof value === 'object' ? value[lang] || value.fa || value.en : value);

// ✅ نمایش یک موضوع راهنما: عنوان، خلاصه و بخش‌ها (دکمه‌ها، فیلدها، ستون‌ها، ...)
const HelpTopicView = ({ topic, lang, query, t }) => {
  return (
    <Box>
      <Typography variant="h5" fontWeight={700} gutterBottom>
        <Highlight text={tr(topic.title, lang)} query={query} />
      </Typography>
      {topic.summary && (
        <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
          <Highlight text={tr(topic.summary, lang)} query={query} />
        </Typography>
      )}

      {(topic.sections ?? []).map((section, sectionIndex) => {
        const Icon = KIND_ICONS[section.kind] ?? LightbulbIcon;
        return (
          <Box key={sectionIndex} sx={{ mt: 3 }}>
            <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
              <Icon fontSize="small" color="primary" />
              <Typography variant="subtitle1" fontWeight={700}>
                {tr(section.title, lang)}
              </Typography>
            </Stack>
            <Divider sx={{ mb: 1 }} />
            <Stack component={section.kind === 'steps' ? 'ol' : 'div'} spacing={1.5} sx={{ m: 0, ps: section.kind === 'steps' ? 3 : 0 }}>
              {(section.items ?? []).map((item, itemIndex) => (
                <Box key={itemIndex} component={section.kind === 'steps' ? 'li' : 'div'}>
                  {item.label && (
                    <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                      <Typography variant="body1" fontWeight={700}>
                        <Highlight text={tr(item.label, lang)} query={query} />
                      </Typography>
                      {/* نام دیگر زبان هم نمایش داده می‌شود تا با برچسب روی صفحه تطبیق داده شود */}
                      {lang === 'en' && item.label?.fa && (
                        <Typography variant="body2" color="text.secondary" dir="rtl">
                          ({item.label.fa})
                        </Typography>
                      )}
                      {item.required && (
                        <Chip size="small" color="error" variant="outlined" label={t('الزامی')} />
                      )}
                    </Stack>
                  )}
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
                    <Highlight text={tr(item.text, lang)} query={query} />
                  </Typography>
                </Box>
              ))}
            </Stack>
          </Box>
        );
      })}
    </Box>
  );
};

export default memo(HelpTopicView);
