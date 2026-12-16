import { BaseApiService, AUTH_ENDPOINTS } from '@/core/http';

class AuthService extends BaseApiService {
  constructor() {
    super('');
  }

  login(data) {
    return this.post(AUTH_ENDPOINTS.LOGIN, data);
  }

  // ✅ کد امنیتی ورود
  captcha() {
    return this.get(AUTH_ENDPOINTS.CAPTCHA);
  }

  captchaRequired() {
    return this.get(AUTH_ENDPOINTS.CAPTCHA_REQUIRED);
  }

  logout() {
    return this.post(AUTH_ENDPOINTS.LOGOUT);
  }

  profile() {
    return this.get(AUTH_ENDPOINTS.PROFILE);
  }

  refreshToken(data) {
    return this.post(AUTH_ENDPOINTS.REFRESH_TOKEN, data);
  }

  forceChangePassword(data) {
    // ✅ اضافه شد
    return this.post(AUTH_ENDPOINTS.FORCE_CHANGE_PASSWORD, data);
  }
}

export default new AuthService();
