import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  Box,
  Button,
  Divider,
  Grid,
  IconButton,
  List,
  ListItemButton,
  ListItemText,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import AddCommentOutlinedIcon from '@mui/icons-material/AddCommentOutlined';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';

import { formatDateTime } from '@/utils';

import { ask, deleteConversation, getConversation, getConversations, getQuota } from '../api/aiAnalyticsApi';
import AIChatPanel from '../components/AIChatPanel';
import AIUsageIndicator from '../components/AIUsageIndicator';
import AnalyticsPageShell from '../components/AnalyticsPageShell';
import { newIdempotencyKey } from '../utils/analytics';

// ✅ دستیار تحلیل ناوگان: گفت‌وگوی جاری + تاریخچه‌ی گفت‌وگوهای همین کاربر
const AIAssistantPage = () => {
  const { t } = useTranslation();
  const [conversations, setConversations] = useState([]);
  const [conversationId, setConversationId] = useState(null);
  const [exchanges, setExchanges] = useState([]);
  const [pending, setPending] = useState(null);
  const [error, setError] = useState(null);
  const [pageError, setPageError] = useState(null);
  const [quota, setQuota] = useState(null);

  const loadConversations = useCallback(async () => {
    try {
      setConversations(await getConversations());
    } catch (e) {
      setPageError(e);
    }
  }, []);

  useEffect(() => {
    getConversations().then(setConversations, setPageError);
    getQuota().then(setQuota, () => {});
  }, []);

  const openConversation = async (id) => {
    setError(null);
    try {
      const detail = await getConversation(id);
      setConversationId(detail.id);
      setExchanges(detail.exchanges);
    } catch (e) {
      setError(e);
    }
  };

  const newConversation = () => {
    setConversationId(null);
    setExchanges([]);
    setError(null);
  };

  const removeConversation = async (id) => {
    try {
      await deleteConversation(id);
      if (id === conversationId) newConversation();
      await loadConversations();
    } catch (e) {
      setError(e);
    }
  };

  const onAsk = async (question) => {
    // همان کلید برای تلاش دوباره‌ی همین سؤال ⇒ مصرف دوباره ثبت نمی‌شود
    const request = { question, conversationId, idempotencyKey: newIdempotencyKey() };
    setPending(request);
    setError(null);
    try {
      const response = await ask(request);
      setExchanges((list) => [...list, response]);
      if (response.conversationId) {
        setConversationId(response.conversationId);
        loadConversations();
      }
      if (response.quota) setQuota(response.quota);
    } catch (e) {
      setError(e);
    } finally {
      setPending(null);
    }
  };

  return (
    <AnalyticsPageShell
      title="دستیار هوشمند ناوگان"
      subtitle="پرسش درباره‌ی وضعیت، هزینه‌ها، سوخت، نگهداری و مأموریت‌ها"
      hidePeriod
      error={pageError}
      actions={<AIUsageIndicator quota={quota} />}
    >
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 3 }}>
          <Paper elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
            <Box p={1.5}>
              <Button fullWidth variant="outlined" startIcon={<AddCommentOutlinedIcon />} onClick={newConversation}>
                {t('گفت‌وگوی جدید')}
              </Button>
            </Box>
            <Divider />
            {conversations.length === 0 ? (
              <Typography variant="body2" color="text.secondary" p={2}>
                {t('هنوز گفت‌وگویی ثبت نشده است.')}
              </Typography>
            ) : (
              <List dense sx={{ maxHeight: 520, overflowY: 'auto' }}>
                {conversations.map((c) => (
                  <ListItemButton key={c.id} selected={c.id === conversationId} onClick={() => openConversation(c.id)}>
                    <ListItemText
                      primary={c.title}
                      secondary={formatDateTime(c.lastMessageAt)}
                      slotProps={{ primary: { noWrap: true, variant: 'body2' } }}
                    />
                    <IconButton
                      size="small"
                      edge="end"
                      aria-label={t('حذف')}
                      onClick={(e) => {
                        e.stopPropagation();
                        removeConversation(c.id);
                      }}
                    >
                      <DeleteOutlineIcon fontSize="small" />
                    </IconButton>
                  </ListItemButton>
                ))}
              </List>
            )}
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, md: 9 }}>
          <Stack>
            <AIChatPanel
              exchanges={exchanges}
              pending={!!pending}
              pendingQuestion={pending?.question}
              onAsk={onAsk}
              disabled={!!quota?.exhausted}
              error={error}
            />
          </Stack>
        </Grid>
      </Grid>
    </AnalyticsPageShell>
  );
};

export default AIAssistantPage;
