import { useMemo, useState } from 'react';

import { Box, Drawer, Stack, Toolbar, useMediaQuery } from '@mui/material';
import { useTheme } from '@mui/material/styles';

import { Outlet } from 'react-router-dom';

import AppSidebar from '@/components/common/navigation/AppSidebar/AppSidebar';
import AppHeader from '../components/layout/AppHeader';

import { menuItems } from '@/config/menuItems';
import { filterMenuByPermission } from '@/utils/filterMenuByPermission';

import { useAuth } from '@/hooks';
import VehicleRequestFab from '@/modules/vehicleRequests/components/VehicleRequestFab';
import DocumentAssistantFab from '@/modules/documentAssistant/components/DocumentAssistantFab';
import useTenantContext from '@/context/tenant/useTenantContext';
import BatoroLogo from '@/components/layout/BatoroLogo';
import SidebarRoad from '@/components/layout/SidebarRoad';

const expandedWidth = 260;
const collapsedWidth = 72;

// ✅ جمع/باز بودن سایدبار در همین مرورگر به خاطر سپرده می‌شود
const COLLAPSED_KEY = 'sidebar_collapsed';

const readCollapsed = () => {
  try {
    return localStorage.getItem(COLLAPSED_KEY) === '1';
  } catch {
    return false;
  }
};

const saveCollapsed = (collapsed) => {
  try {
    localStorage.setItem(COLLAPSED_KEY, collapsed ? '1' : '0');
  } catch {
    // ذخیره نشد (مثلاً حالت خصوصی مرورگر)؛ فقط تا بارگذاری بعدی یادش نمی‌ماند
  }
};

function MainLayout() {
  const theme = useTheme();
  // ✅ در موبایل/تبلت سایدبار جا نمی‌گیرد: به‌صورت پنل روی صفحه باز و بسته می‌شود
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const [collapsed, setCollapsed] = useState(readCollapsed);
  const [mobileOpen, setMobileOpen] = useState(false);

  const { can } = useAuth();
  const { tenant } = useTenantContext();

  const drawerWidth = collapsed ? collapsedWidth : expandedWidth;

  const toggleSidebar = () => {
    if (isMobile) {
      setMobileOpen((prev) => !prev);
      return;
    }
    const next = !collapsed;
    setCollapsed(next);
    saveCollapsed(next);
  };

  // قابلیت‌هایی که سوپرادمین برای هر سازمان جدا روشن/خاموش می‌کند (آیتم‌های منو با `feature`)
  const vehicleRequestsEnabled = !!tenant?.vehicleRequestsEnabled;

  const visibleMenuItems = useMemo(
    () =>
      filterMenuByPermission(menuItems, can, (feature) =>
        feature === 'vehicleRequests' ? vehicleRequestsEnabled : true,
      ),
    [can, vehicleRequestsEnabled],
  );

  return (
    <Box sx={{ display: 'flex' }}>
      <AppHeader
        sidebarOpen={isMobile ? mobileOpen : !collapsed}
        onToggleSidebar={toggleSidebar}
      />

      {isMobile ? (
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          ModalProps={{ keepMounted: true }}
          sx={{
            '& .MuiDrawer-paper': {
              width: expandedWidth,
              boxSizing: 'border-box',
              bgcolor: 'sidebar.main',
            },
          }}
        >
          {/* انتخاب یک صفحه، پنل را می‌بندد */}
          <Box
            sx={{ display: 'contents' }}
            onClick={(event) => {
              if (event.target.closest('a')) setMobileOpen(false);
            }}
          >
            <SidebarRoad />
            <BatoroLogo />
            <AppSidebar items={visibleMenuItems} collapsed={false} />
          </Box>
        </Drawer>
      ) : (
        <Drawer
          variant="permanent"
          sx={{
            width: drawerWidth,
            flexShrink: 0,
            transition: 'width .3s ease',

            '& .MuiDrawer-paper': {
              width: drawerWidth,
              overflowX: 'hidden',
              transition: 'width .3s ease',
              boxSizing: 'border-box',
              bgcolor: 'sidebar.main',
              borderLeft: '1px solid',
              borderLeftColor: 'divider',
              borderRight: 'none',
            },
          }}
        >
          <SidebarRoad />

          {/* ✅ لوگوی باتورو در جایگاه بالای سایدبار (قبلاً یک Toolbar خالی هم‌ارتفاع نوار بالا) */}
          <BatoroLogo collapsed={collapsed} />

          <AppSidebar items={visibleMenuItems} collapsed={collapsed} />
        </Drawer>
      )}

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          minWidth: 0, // ✅ جدول‌های پهن، صفحه را از کنار سایدبار بیرون نزنند
          p: { xs: 2, md: 3 },
          bgcolor: 'background.default',
          minHeight: '100vh',
          position: 'relative', // ✅ اضافه شد — تا Overlay نقشه فقط همینجا محدود بمونه
        }}
      >
        <Toolbar />

        <Outlet />
      </Box>

      {/* ✅ دکمه‌های شناور در گوشه‌ی پایین، سمت مخالف سایدبار، کنار هم.
          «right» در حالت فارسی با افزونه‌ی RTL (cssjanus) به left تبدیل می‌شود. */}
      <Stack
        direction="row"
        spacing={1.5}
        alignItems="center"
        sx={{ position: 'fixed', bottom: 24, right: 24, zIndex: (theme) => theme.zIndex.speedDial }}
      >
        <DocumentAssistantFab />
        <VehicleRequestFab />
      </Stack>
    </Box>
  );
}

export default MainLayout;
