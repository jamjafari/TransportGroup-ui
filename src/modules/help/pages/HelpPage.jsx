import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Box,
  Card,
  CardContent,
  IconButton,
  InputAdornment,
  List,
  ListItemButton,
  ListItemText,
  ListSubheader,
  Stack,
  TextField,
  Typography,
  useMediaQuery,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import SearchIcon from '@mui/icons-material/Search';
import ClearIcon from '@mui/icons-material/Clear';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';

import useLocale from '@/context/locale/useLocale';

import { HELP_GROUPS } from '../content';
import useHelpTopics from '../hooks/useHelpTopics';
import { searchTopics } from '../utils/helpSearch';
import HelpTopicView from '../components/HelpTopicView';
import Highlight from '../components/Highlight';

const tr = (value, lang) => (value && typeof value === 'object' ? value[lang] || value.fa || value.en : value);

// ✅ صفحه‌ی راهنمای دوزبانه: فهرست موضوعات + جستجو. موضوع و عبارت جستجو در آدرس می‌مانند
// تا دکمه‌ی «؟» نوار بالا بتواند مستقیم به راهنمای صفحه‌ی فعلی لینک بدهد.
const HelpPage = () => {
  const { t } = useTranslation();
  const { locale } = useLocale();
  const lang = locale.code === 'en' ? 'en' : 'fa';
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const contentRef = useRef(null);

  const topics = useHelpTopics();
  const [params, setParams] = useSearchParams();
  const topicId = params.get('topic');
  const [query, setQuery] = useState(params.get('q') ?? '');

  const results = useMemo(() => searchTopics(topics, query, lang), [topics, query, lang]);

  // نتایج بر اساس گروه دسته‌بندی می‌شوند؛ هنگام جستجو ترتیب امتیاز حفظ می‌شود
  const grouped = useMemo(() => {
    if (query.trim()) return [{ id: 'results', title: null, topics: results }];
    return HELP_GROUPS.map((group) => ({
      ...group,
      topics: results.filter((topic) => topic.group === group.id),
    })).filter((group) => group.topics.length > 0);
  }, [results, query]);

  const selected = topics.find((topic) => topic.id === topicId) ?? null;

  // نسخه‌ی تابعی تا به‌روزرسانی تأخیری جستجو، موضوع تازه انتخاب‌شده را پاک نکند
  const updateParams = (next) => {
    setParams(
      (prev) => {
        const merged = new URLSearchParams(prev);
        Object.entries(next).forEach(([key, value]) => (value ? merged.set(key, value) : merged.delete(key)));
        return merged;
      },
      { replace: true },
    );
  };

  const openTopic = (id) => {
    updateParams({ topic: id });
    contentRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
  };

  // عبارت جستجو با تأخیر کوتاه در آدرس ذخیره می‌شود
  useEffect(() => {
    const timer = setTimeout(() => updateParams({ q: query.trim() }), 300);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  const showList = !isMobile || !selected;
  const showTopic = !isMobile || selected;

  const searchField = (
    <TextField
      fullWidth
      size="small"
      autoFocus={!isMobile}
      value={query}
      onChange={(event) => setQuery(event.target.value)}
      placeholder={t('جستجو در راهنما (نام دکمه، فیلد یا صفحه)')}
      slotProps={{
        input: {
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon />
            </InputAdornment>
          ),
          endAdornment: query ? (
            <InputAdornment position="end">
              <IconButton size="small" aria-label={t('پاک کردن')} onClick={() => setQuery('')}>
                <ClearIcon fontSize="small" />
              </IconButton>
            </InputAdornment>
          ) : null,
        },
      }}
    />
  );

  return (
    <Box>
      <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
        <HelpOutlineIcon color="primary" />
        <Typography variant="h4" fontWeight={700}>
          {t('راهنمای نرم‌افزار')}
        </Typography>
      </Stack>

      <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-start', flexDirection: { xs: 'column', md: 'row' } }}>
        {showList && (
          <Card sx={{ width: { xs: '100%', md: 340 }, flexShrink: 0, position: { md: 'sticky' }, top: { md: 88 } }}>
            <CardContent sx={{ pb: 1 }}>
              {searchField}
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
                {t('{{count}} موضوع', { count: results.length })}
              </Typography>
            </CardContent>
            <List dense sx={{ maxHeight: { md: 'calc(100vh - 260px)' }, overflowY: 'auto', pt: 0 }}>
              {grouped.map((group) => (
                <Box key={group.id} component="li" sx={{ listStyle: 'none' }}>
                  <Box component="ul" sx={{ p: 0 }}>
                    {group.title && (
                      <ListSubheader sx={{ fontWeight: 700, lineHeight: '32px' }}>{tr(group.title, lang)}</ListSubheader>
                    )}
                    {group.topics.map((topic) => (
                      <ListItemButton key={topic.id} selected={topic.id === topicId} onClick={() => openTopic(topic.id)}>
                        <ListItemText
                          primary={<Highlight text={tr(topic.title, lang)} query={query} />}
                          secondary={query.trim() ? tr(topic.summary, lang) : null}
                          slotProps={{ secondary: { noWrap: true } }}
                        />
                      </ListItemButton>
                    ))}
                  </Box>
                </Box>
              ))}
              {results.length === 0 && (
                <Typography variant="body2" color="text.secondary" sx={{ px: 2, py: 3, textAlign: 'center' }}>
                  {t('موضوعی پیدا نشد. کلمه‌ی دیگری را امتحان کنید.')}
                </Typography>
              )}
            </List>
          </Card>
        )}

        {showTopic && (
          <Card ref={contentRef} sx={{ flexGrow: 1, minWidth: 0, width: '100%' }}>
            <CardContent sx={{ p: { xs: 2, md: 3 } }}>
              {isMobile && selected && (
                <IconButton aria-label={t('بازگشت')} onClick={() => updateParams({ topic: null })} sx={{ mb: 1 }}>
                  <ArrowBackIcon sx={{ transform: theme.direction === 'rtl' ? 'scaleX(-1)' : 'none' }} />
                </IconButton>
              )}
              {selected ? (
                <HelpTopicView topic={selected} lang={lang} query={query} t={t} />
              ) : (
                <Box sx={{ py: 6, textAlign: 'center' }}>
                  <HelpOutlineIcon sx={{ fontSize: 56, color: 'text.disabled' }} />
                  <Typography variant="h6" sx={{ mt: 1 }}>
                    {t('یک موضوع را از فهرست انتخاب کنید')}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {t('برای پیدا کردن توضیح هر دکمه یا فیلد، نام آن را در کادر جستجو بنویسید.')}
                  </Typography>
                </Box>
              )}
            </CardContent>
          </Card>
        )}
      </Box>
    </Box>
  );
};

export default memo(HelpPage);
