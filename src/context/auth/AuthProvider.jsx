import { useState, useEffect, useCallback, useMemo } from 'react';

import AuthContext from './AuthContext';
import { AuthRepository } from '@/repositories';
import {
  tokenManager,
  decodeToken,
  hasPermission,
  hasAnyPermission,
  hasAllPermissions,
} from '@/core/auth';
import { refreshSession } from '@/core/http';
import { clearPlateColors } from '@/components/common/plate/plateColorStore';

import useIdleLogout from './useIdleLogout';
import IdleWarningDialog from './IdleWarningDialog';

const DEFAULT_IDLE_MINUTES = 30;

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const [idleMinutes, setIdleMinutes] = useState(DEFAULT_IDLE_MINUTES);

  // ✅ Access Token فقط در حافظه؛ Refresh Token را سرور در کوکی HttpOnly گذاشته است
  const applySession = useCallback((result) => {
    tokenManager.setToken(result.accessToken);

    const decoded = decodeToken(result.accessToken);
    setToken(result.accessToken);
    setUser(decoded);
    // ✅ مدت بی‌فعالیتی مجاز از سرور (UserSessionOptions)
    if (result.idleTimeoutMinutes > 0) setIdleMinutes(result.idleTimeoutMinutes);

    return decoded; // ✅ اضافه شد
  }, []);

  const login = useCallback(
    async (credentials) => {
      const result = await AuthRepository.login(credentials);

      if (result.mustChangePassword) {
        return result;
      }

      const decodedUser = applySession(result);
      return { ...result, user: decodedUser }; // ✅ اضافه شد
    },
    [applySession],
  );

  const forceChangePassword = useCallback(
    async ({ userName, currentPassword, newPassword }) => {
      const result = await AuthRepository.forceChangePassword({
        userName,
        currentPassword,
        newPassword,
      });

      const decodedUser = applySession(result);
      return { ...result, user: decodedUser }; // ✅ اضافه شد
    },
    [applySession],
  );

  const logout = useCallback(async () => {
    // کوکی HttpOnly را فقط سرور می‌تواند پاک کند؛ Refresh Token هم همان‌جا باطل می‌شود
    try {
      await AuthRepository.logout();
    } catch {
      // حتی اگر سرور در دسترس نبود، نشست سمت کاربر بسته می‌شود
    }

    tokenManager.clear();
    clearPlateColors(); // ✅ رنگ پلاک‌های سازمان قبلی برای کاربر بعدی نمی‌ماند
    setToken(null);
    setUser(null);
  }, []);

  // ✅ بعد از بارگذاری صفحه Access Token در حافظه نیست؛ با کوکی Refresh یک توکن تازه می‌گیریم
  const restoreUser = useCallback(async () => {
    try {
      const result = await refreshSession();
      applySession(result);
    } catch {
      // کوکی معتبری وجود ندارد — کاربر وارد نشده است
      tokenManager.clear();
    } finally {
      setLoading(false);
    }
  }, [applySession]);

  useEffect(() => {
    restoreUser();
  }, [restoreUser]);

  // ✅ خروج خودکار بعد از بی‌فعالیتی؛ پیام دلیل خروج در صفحه‌ی ورود نمایش داده می‌شود
  const handleIdle = useCallback(async () => {
    try {
      sessionStorage.setItem('tg_logout_reason', 'idle');
    } catch {
      /* ignore */
    }
    await logout();
    window.location.assign('/login');
  }, [logout]);

  // ✅ کاربر فعال است: نشست سمت سرور (انقضای لغزان) تمدید شود
  const keepAlive = useCallback(() => {
    refreshSession().then(applySession).catch(() => {});
  }, [applySession]);

  const { remainingMs, stayActive } = useIdleLogout({
    enabled: !!token,
    timeoutMinutes: idleMinutes,
    onIdle: handleIdle,
    onActive: keepAlive,
  });

  const value = useMemo(
    () => ({
      user,
      token,
      loading,
      login,
      logout,
      restoreUser,
      forceChangePassword,
      isAuthenticated: !!token,
      can: (permission) => hasPermission(user, permission),
      canAny: (permissions) => hasAnyPermission(user, permissions),
      canAll: (permissions) => hasAllPermissions(user, permissions),
    }),
    [user, token, loading, login, logout, restoreUser, forceChangePassword],
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
      <IdleWarningDialog remainingMs={remainingMs} onStay={stayActive} onLogout={handleIdle} />
    </AuthContext.Provider>
  );
};

export default AuthProvider;
