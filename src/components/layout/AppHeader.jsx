import {
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Skeleton,
  Box,
  Tooltip,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import MenuOpenIcon from '@mui/icons-material/MenuOpen';
import { useTheme } from '@mui/material/styles';

import { useTranslation } from 'react-i18next';

import UserMenu from './UserMenu';
import ThemeModeToggle from './ThemeModeToggle';
import LanguageToggle from './LanguageToggle';
import { HelpButton } from '@/modules/help';
import OpenMissionsHeaderButton from '@/modules/missions/components/OpenMissionsHeaderButton';
import RotationHeaderButton from '@/modules/rotation/components/RotationHeaderButton';
import DriverMessagesHeaderButton from '@/modules/dispatch/components/DriverMessagesHeaderButton';
import WebsiteRequestsHeaderButton from '@/modules/admin/sales/leads/components/WebsiteRequestsHeaderButton';
import SmsCreditAlertHeaderButton from '@/modules/admin/sms/SmsCreditAlertHeaderButton';
import { COMMERCIAL_ENABLED } from '@/config/features';
import { useTenantContext } from '@/context/tenant';
import { AppAvatar } from '@/components';
import { getFileUrl } from '@/utils';
import { getTenantDisplayName } from '@/utils/tenantName';

function AppHeader({ sidebarOpen, onToggleSidebar }) {
  const { tenant, loading } = useTenantContext();
  const { t } = useTranslation();
  const isRtl = useTheme().direction === 'rtl';

  return (
    <AppBar
      position="fixed"
      sx={{
        bgcolor: 'surface.header',
        color: 'surface.headerText',
        boxShadow: 'none',
        borderBottom: '1px solid',
        borderBottomColor: 'divider',
      }}
    >
      <Toolbar sx={{ gap: 1.7 }}>
        <Tooltip title={t(sidebarOpen ? 'جمع کردن منو' : 'باز کردن منو')}>
          <IconButton
            onClick={onToggleSidebar}
            aria-label={t(sidebarOpen ? 'جمع کردن منو' : 'باز کردن منو')}
            aria-expanded={sidebarOpen}
          >
            {/* فلش آیکن به سمت سایدبار؛ در فارسی (سایدبار سمت راست) آینه می‌شود */}
            {sidebarOpen ? (
              <MenuOpenIcon sx={{ transform: isRtl ? 'scaleX(-1)' : 'none' }} />
            ) : (
              <MenuIcon />
            )}
          </IconButton>
        </Tooltip>

        {loading ? (
          <>
            <Skeleton variant="circular" width={32} height={32} />
            <Skeleton variant="text" width={160} height={32} />
          </>
        ) : (
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.7,
              flexGrow: 1,
              marginLeft: 27,
            }}
          >
            <AppAvatar
              src={tenant?.logoUrl ? getFileUrl(tenant.logoUrl) : undefined}
              name={getTenantDisplayName(tenant)}
              sx={{ marginLeft: 30 }}
              size={64}
            />

            <Typography variant="h2">
              {getTenantDisplayName(tenant) || t('گروه حمل‌ونقل')}
            </Typography>
          </Box>
        )}

        {COMMERCIAL_ENABLED && <SmsCreditAlertHeaderButton />}
        {COMMERCIAL_ENABLED && <WebsiteRequestsHeaderButton />}

        <DriverMessagesHeaderButton />

        <RotationHeaderButton />

        <OpenMissionsHeaderButton />

        <HelpButton />

        <LanguageToggle />

        <ThemeModeToggle />

        <UserMenu />
      </Toolbar>
    </AppBar>
  );
}

export default AppHeader;
