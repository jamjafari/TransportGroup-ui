import React, { memo, useCallback, useState } from 'react';

import {
  Collapse,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  ListSubheader,
  Popover,
  Tooltip,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';

import { NavLink, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const itemSx = (collapsed, level) => ({
  pl: 2 + level * 2,
  justifyContent: collapsed ? 'center' : 'initial',
  color: 'sidebar.text',
  '&:hover': {
    bgcolor: 'sidebar.hover',
  },
  '& .MuiListItemText-primary': {
    fontSize: 18,
    fontWeight: 1000,
    transition: 'font-size 0.2s ease, color 0.2s ease', // ✅ برای تغییر نرم سایز/رنگ
  },
  '&.active': {
    bgcolor: 'sidebar.active',
    '& .MuiListItemText-primary': {
      fontSize: 20, // ✅ فونت بزرگ‌تر برای آیتم فعال
      fontWeight: 1000,
      color: 'sidebar.activeText', // ✅ رنگ متفاوت برای آیتم فعال
    },
  },
});

// ✅ استایل جداگانه برای آیتم‌های والد وقتی یکی از زیرمنوهاشون فعال است (چون NavLink نیستند)
const parentActiveSx = (isChildActive) =>
  isChildActive
    ? {
        bgcolor: 'sidebar.active',
        '& .MuiListItemText-primary': {
          fontSize: 20,
          fontWeight: 900,
          color: 'sidebar.activeText',
        },
      }
    : {};

const pressSx = (pressed) => ({
  transition: 'transform 0.2s ease',
  transform: pressed ? 'scale(1.07)' : 'scale(1)',
});

// ✅ بررسی بازگشتی اینکه آیا مسیر فعلی داخل یکی از زیرمنوهای این آیتم است
const isDescendantActive = (item, pathname) => {
  if (!item.children) return false;
  return item.children.some(
    (child) => child.path === pathname || isDescendantActive(child, pathname),
  );
};

const ItemMenu = ({ item, collapsed, level = 0, open: openProp, onToggle }) => {
  // ✅ یک نقطه‌ی ترجمه برای کل منو: برچسب‌های menuItems فارسی‌اند و خودشان
  // کلید ترجمه هستند، پس همین t() هر ۳۰ آیتم منو را پوشش می‌دهد.
  const { t } = useTranslation();

  const location = useLocation();
  const [pressed, setPressed] = useState(false);

  // ✅ باز/بسته بودن را والد کنترل می‌کند (AppMenu برای سطح اول، همین کامپوننت برای زیرمنوها)
  // تا در هر سطح فقط یک منو باز باشد. اگر والد کنترل نکند، مثل قبل حالت محلی دارد.
  const [localOpen, setLocalOpen] = useState(false);
  const isControlled = typeof onToggle === 'function';
  const open = isControlled ? Boolean(openProp) : localOpen;

  const toggle = () => {
    if (isControlled) onToggle(item.id);
    else setLocalOpen((prev) => !prev);
  };

  // زیرمنوهای همین آیتم: باز شدن یکی، خواهرهایش را می‌بندد
  const [openChildId, setOpenChildId] = useState(null);
  const handleChildToggle = useCallback(
    (id) => setOpenChildId((prev) => (prev === id ? null : id)),
    [],
  );

  const triggerPressEffect = () => {
    setPressed(true);
    setTimeout(() => setPressed(false), 200);
  };

  const hasChildren = item.children && item.children.length > 0;
  const childActive =
    hasChildren && isDescendantActive(item, location.pathname);

  // ✅ حالت جمع‌شده: راهنمای نام آیتم و منوی شناورِ زیرمنوها، به سمت محتوای صفحه.
  // جای Tooltip/Popover با جاوااسکریپت حساب می‌شود و افزونه‌ی RTL آن را برنمی‌گرداند،
  // پس سمت آن بر اساس جهت صفحه انتخاب می‌شود (سایدبار در فارسی سمت راست است).
  const isRtl = useTheme().direction === 'rtl';
  const towardContent = isRtl ? 'left' : 'right';
  const towardSidebar = isRtl ? 'right' : 'left';
  const [flyoutAnchor, setFlyoutAnchor] = useState(null);

  const withTooltip = (node) =>
    collapsed ? (
      <Tooltip
        title={t(item.label)}
        placement={towardContent}
        arrow
        disableHoverListener={Boolean(flyoutAnchor)}
      >
        {node}
      </Tooltip>
    ) : (
      node
    );

  if (hasChildren) {
    return (
      <>
        {withTooltip(
        <ListItemButton
          onClick={(event) => {
            triggerPressEffect();
            if (collapsed) setFlyoutAnchor(event.currentTarget);
            else toggle();
          }}
          aria-haspopup={collapsed ? 'menu' : undefined}
          disabled={item.disabled}
          sx={{
            ...itemSx(collapsed, level),
            ...parentActiveSx(childActive), // ✅ اضافه شد
            ...pressSx(pressed),
            '&:hover': { bgcolor: 'sidebar.hover' },
          }}
        >
          <ListItemIcon
            sx={{
              minWidth: 0,
              mr: collapsed ? 0 : 2,
              justifyContent: 'center',
              color: 'sidebar.icon',
            }}
          >
            {item.icon}
          </ListItemIcon>

          {!collapsed && <ListItemText primary={t(item.label)} />}
          {!collapsed && (open ? <ExpandLessIcon /> : <ExpandMoreIcon />)}
        </ListItemButton>,
        )}

        {collapsed && (
          <Popover
            open={Boolean(flyoutAnchor)}
            anchorEl={flyoutAnchor}
            onClose={() => setFlyoutAnchor(null)}
            anchorOrigin={{ vertical: 'top', horizontal: towardContent }}
            transformOrigin={{ vertical: 'top', horizontal: towardSidebar }}
            // انتخاب یک صفحه منوی شناور را می‌بندد
            onClick={(event) => {
              if (event.target.closest('a')) setFlyoutAnchor(null);
            }}
            slotProps={{
              paper: {
                sx: { bgcolor: 'sidebar.main', minWidth: 230, maxHeight: '70vh', mx: 0.5 },
              },
            }}
          >
            <List
              disablePadding
              subheader={
                <ListSubheader
                  sx={{ bgcolor: 'sidebar.main', color: 'sidebar.text', fontWeight: 900, lineHeight: '40px' }}
                >
                  {t(item.label)}
                </ListSubheader>
              }
            >
              {item.children.map((child) => (
                <ItemMenu
                  key={child.id}
                  item={child}
                  collapsed={false}
                  open={openChildId === child.id}
                  onToggle={handleChildToggle}
                />
              ))}
            </List>
          </Popover>
        )}

        {!collapsed && (
          <Collapse in={open} timeout="auto" unmountOnExit>
            <List disablePadding>
              {item.children.map((child) => (
                <ItemMenu
                  key={child.id}
                  item={child}
                  collapsed={collapsed}
                  level={level + 1}
                  open={openChildId === child.id}
                  onToggle={handleChildToggle}
                />
              ))}
            </List>
          </Collapse>
        )}
      </>
    );
  }

  return withTooltip(
    <ListItemButton
      component={NavLink}
      to={item.path}
      disabled={item.disabled}
      onClick={triggerPressEffect}
      aria-label={collapsed ? t(item.label) : undefined}
      sx={{
        ...itemSx(collapsed, level),
        ...pressSx(pressed),
      }}
    >
      <ListItemIcon
        sx={{
          minWidth: 0,
          mr: collapsed ? 0 : 2,
          justifyContent: 'center',
          color: 'sidebar.icon',
        }}
      >
        {item.icon}
      </ListItemIcon>

      {!collapsed && <ListItemText primary={t(item.label)} />}
    </ListItemButton>,
  );
};

export default memo(ItemMenu);
