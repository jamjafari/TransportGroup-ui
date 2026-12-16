import { IconButton, Tooltip } from '@mui/material';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import useHelpTopics from '../hooks/useHelpTopics';
import { findTopicForPath } from '../utils/helpSearch';

// ✅ دکمه‌ی «؟» نوار بالا: راهنمای همین صفحه را باز می‌کند (اگر موضوعی برای آن باشد)
const HelpButton = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const topics = useHelpTopics();

  const label = t('راهنما');

  const handleClick = () => {
    const topic = findTopicForPath(topics, pathname);
    navigate(topic ? `/help?topic=${encodeURIComponent(topic.id)}` : '/help');
  };

  return (
    <Tooltip title={label}>
      <IconButton onClick={handleClick} aria-label={label} color="inherit">
        <HelpOutlineIcon />
      </IconButton>
    </Tooltip>
  );
};

export default HelpButton;
