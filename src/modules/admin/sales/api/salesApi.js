import axiosClient from '@/core/http/axiosClient';
import i18n from '@/i18n';

// ✅ API بخش «فروش و اشتراک» (سوپرادمین). مستقیم با axiosClient تا پیام خطای سرور ({ message }) حفظ شود.

const toError = (error, fallback) => {
  const data = error.response?.data;
  const result = new Error(data?.message || i18n.t(fallback), { cause: error });
  result.status = error.response?.status;
  return result;
};

const call = async (request, fallback = 'ارتباط با سرور انجام نشد.') => {
  try {
    return (await request()).data;
  } catch (error) {
    throw toError(error, fallback);
  }
};

export const getBillingSettings = () => call(() => axiosClient.get('/billing-settings'));
export const updateBillingSettings = (settings) => call(() => axiosClient.put('/billing-settings', settings));

export const getAuditLogs = (params) => call(() => axiosClient.get('/audit-logs', { params }));

// ---------- بازاریابان ----------
export const getPartners = () => call(() => axiosClient.get('/sales-partners'));
export const getPartner = (id) => call(() => axiosClient.get(`/sales-partners/${id}`));
export const getPartnerHistory = (id) => call(() => axiosClient.get(`/sales-partners/${id}/history`));
export const createPartner = (data) => call(() => axiosClient.post('/sales-partners', data));
export const updatePartner = (id, data) => call(() => axiosClient.put(`/sales-partners/${id}`, data));
export const changePartnerStatus = (id, data) => call(() => axiosClient.post(`/sales-partners/${id}/status`, data));
export const createAgreement = (id, data) => call(() => axiosClient.post(`/sales-partners/${id}/agreements`, data));
export const updateAgreement = (agreementId, data) => call(() => axiosClient.put(`/sales-partners/agreements/${agreementId}`, data));
export const createCommissionRule = (id, data) => call(() => axiosClient.post(`/sales-partners/${id}/commission-rules`, data));
export const updateCommissionRule = (ruleId, data) => call(() => axiosClient.put(`/sales-partners/commission-rules/${ruleId}`, data));
export const regenerateReferralCode = (id, data) => call(() => axiosClient.post(`/sales-partners/${id}/referral-codes/regenerate`, data));

// ---------- سرنخ‌ها ----------
export const getLeads = (params) => call(() => axiosClient.get('/sales-leads', { params }));
export const getLead = (id) => call(() => axiosClient.get(`/sales-leads/${id}`));
export const getLeadHistory = (id) => call(() => axiosClient.get(`/sales-leads/${id}/history`));
export const getLeadOwners = () => call(() => axiosClient.get('/sales-leads/owners'));
export const getCustomerTenants = () => call(() => axiosClient.get('/sales-leads/tenants'));
export const checkLeadDuplicates = (data) => call(() => axiosClient.post('/sales-leads/duplicates', data));
export const createLead = (data) => call(() => axiosClient.post('/sales-leads', data));
export const updateLead = (id, data) => call(() => axiosClient.put(`/sales-leads/${id}`, data));
export const changeLeadStatus = (id, data) => call(() => axiosClient.post(`/sales-leads/${id}/status`, data));
export const addLeadActivity = (id, data) => call(() => axiosClient.post(`/sales-leads/${id}/activities`, data));
export const assignLeadOwner = (id, data) => call(() => axiosClient.post(`/sales-leads/${id}/owner`, data));
export const changeLeadPartner = (id, data) => call(() => axiosClient.post(`/sales-leads/${id}/partner`, data));
export const convertLead = (id, data) => call(() => axiosClient.post(`/sales-leads/${id}/convert`, data));
export const sendLeadSms = (id, body) => call(() => axiosClient.post(`/sales-leads/${id}/sms`, { body }));

// ---------- انتساب سازمان‌ها ----------
export const getAttributions = (params) => call(() => axiosClient.get('/partner-attributions', { params }));
export const reassignAttribution = (tenantId, data) => call(() => axiosClient.post(`/partner-attributions/${tenantId}/reassign`, data));

// ---------- کاتالوگ قیمت ----------
export const getPricingCatalog = (activeOnly = false) => call(() => axiosClient.get('/pricing/catalog', { params: { activeOnly } }));
export const getQuote = (params) => call(() => axiosClient.get('/pricing/quote', { params }));
export const createPlan = (data) => call(() => axiosClient.post('/pricing/plans', data));
export const updatePlan = (planId, data) => call(() => axiosClient.put(`/pricing/plans/${planId}`, data));
export const createPriceVersion = (planId, data) => call(() => axiosClient.post(`/pricing/plans/${planId}/price-versions`, data));
export const updatePriceVersion = (versionId, data) => call(() => axiosClient.put(`/pricing/price-versions/${versionId}`, data));
export const createPeriod = (data) => call(() => axiosClient.post('/pricing/periods', data));
export const updatePeriod = (id, data) => call(() => axiosClient.put(`/pricing/periods/${id}`, data));
export const createAddOn = (data) => call(() => axiosClient.post('/pricing/add-ons', data));
export const updateAddOn = (id, data) => call(() => axiosClient.put(`/pricing/add-ons/${id}`, data));
export const createAddOnPrice = (id, data) => call(() => axiosClient.post(`/pricing/add-ons/${id}/prices`, data));
export const updateAddOnPrice = (priceId, data) => call(() => axiosClient.put(`/pricing/add-on-prices/${priceId}`, data));

// ---------- اشتراک سازمان‌ها ----------
export const getSubscriptions = (params) => call(() => axiosClient.get('/sales-subscriptions', { params }));
export const getSubscription = (id) => call(() => axiosClient.get(`/sales-subscriptions/${id}`));
export const previewSubscription = (data) => call(() => axiosClient.post('/sales-subscriptions/preview', data));
export const createSubscription = (data) => call(() => axiosClient.post('/sales-subscriptions', data));
export const activateSubscription = (id) => call(() => axiosClient.post(`/sales-subscriptions/${id}/activate`));
export const cancelSubscription = (id, data) => call(() => axiosClient.post(`/sales-subscriptions/${id}/cancel`, data));
export const previewLegacyMigration = () => call(() => axiosClient.get('/sales-subscriptions/legacy/preview'));
export const migrateLegacy = () => call(() => axiosClient.post('/sales-subscriptions/legacy/migrate'));

// ---------- اعتبار هوش مصنوعی ----------
export const getAICreditCatalog = () => call(() => axiosClient.get('/ai-credits/catalog'));
export const createAIPackage = (data) => call(() => axiosClient.post('/ai-credits/packages', data));
export const updateAIPackage = (id, data) => call(() => axiosClient.put(`/ai-credits/packages/${id}`, data));
export const createAIPackageVersion = (id, data) => call(() => axiosClient.post(`/ai-credits/packages/${id}/versions`, data));
export const updateAIPackageVersion = (versionId, data) => call(() => axiosClient.put(`/ai-credits/package-versions/${versionId}`, data));
export const createAICreditRate = (data) => call(() => axiosClient.post('/ai-credits/rates', data));
export const createAIProviderPrice = (data) => call(() => axiosClient.post('/ai-credits/provider-prices', data));
export const getAICreditSettings = () => call(() => axiosClient.get('/ai-credits/settings'));
export const updateAICreditSettings = (data) => call(() => axiosClient.put('/ai-credits/settings', data));
export const getAICreditAccounts = (params) => call(() => axiosClient.get('/ai-credits/tenants', { params }));
export const getAICreditAccount = (tenantId) => call(() => axiosClient.get(`/ai-credits/tenants/${tenantId}`));
export const grantAICreditPackage = (tenantId, data) => call(() => axiosClient.post(`/ai-credits/tenants/${tenantId}/packages`, data));
export const adjustAICredits = (tenantId, data) => call(() => axiosClient.post(`/ai-credits/tenants/${tenantId}/adjust`, data));
export const runAIMonthlyGrants = () => call(() => axiosClient.post('/ai-credits/run-monthly-grants'));
export const getAICreditReport = (params) => call(() => axiosClient.get('/ai-credits/report', { params }));

// ---------- فاکتور و پرداخت ----------
export const getInvoices = (params) => call(() => axiosClient.get('/invoices', { params }));
export const getInvoice = (id) => call(() => axiosClient.get(`/invoices/${id}`));
export const createInvoiceFromSubscription = (subscriptionId) => call(() => axiosClient.post(`/invoices/from-subscription/${subscriptionId}`));
export const createInvoiceForPackage = (data) => call(() => axiosClient.post('/invoices/ai-package', data));
export const voidInvoice = (id, data) => call(() => axiosClient.post(`/invoices/${id}/void`, data));
export const recordManualPayment = (id, data) => call(() => axiosClient.post(`/invoices/${id}/manual-payment`, data));
export const startInvoicePayment = (id, data) => call(() => axiosClient.post(`/invoices/${id}/pay`, data));
export const getPaymentGateways = () => call(() => axiosClient.get('/invoices/gateways'));
export const setPaymentGateway = (name, enabled) => call(() => axiosClient.put(`/invoices/gateways/${name}`, { enabled }));
export const getPaymentGatewayStatus = () => call(() => axiosClient.get('/invoices/gateways/status'));
export const checkPaymentGateway = (name) => call(() => axiosClient.post(`/invoices/gateways/${name}/check`));
export const verifyPayment = (id) => call(() => axiosClient.post(`/payments/${id}/verify`));
export const refundPayment = (id, data) => call(() => axiosClient.post(`/payments/${id}/refund`, data));
export const reconcilePayments = () => call(() => axiosClient.post('/payments/reconcile'));

// ---------- مدیر شرکت ----------
export const getMyBillingPage = () => call(() => axiosClient.get('/billing/me/page'));
export const getMyInvoices = () => call(() => axiosClient.get('/billing/me/invoices'));
export const payMyInvoice = (id, data) => call(() => axiosClient.post(`/billing/me/invoices/${id}/pay`, data));
export const buyAIPackage = (packageId) => call(() => axiosClient.post('/billing/me/ai-packages', { packageId }));
export const getMySubscription = () => call(() => axiosClient.get('/billing/me/subscription'));
export const getMyAICredits = () => call(() => axiosClient.get('/billing/me/ai-credits'));
// ---------- خرید خودسرویس اشتراک ----------
export const getMyPlanCatalog = () => call(() => axiosClient.get('/billing/me/catalog'));
export const quoteMySubscription = (data) => call(() => axiosClient.post('/billing/me/subscriptions/quote', data));
export const orderMySubscription = (data) => call(() => axiosClient.post('/billing/me/subscriptions', data));
export const cancelMyOrder = (id) => call(() => axiosClient.post(`/billing/me/subscriptions/${id}/cancel`));
export const getMyAiAllowance = () => call(() => axiosClient.get('/billing/me/ai-allowance'));

// ---------- پورسانت و تسویه ----------
export const getCommissions = (params) => call(() => axiosClient.get('/commissions', { params }));
export const getCommissionBalances = () => call(() => axiosClient.get('/commissions/balances'));
export const approveCommission = (id) => call(() => axiosClient.post(`/commissions/${id}/approve`));
export const disputeCommission = (id, data) => call(() => axiosClient.post(`/commissions/${id}/dispute`, data));
export const getPayoutRequests = () => call(() => axiosClient.get('/payout-requests'));
export const reviewPayoutRequest = (id, data) => call(() => axiosClient.post(`/payout-requests/${id}/review`, data));
export const getPayouts = () => call(() => axiosClient.get('/payouts'));
export const recordPayout = (data) => call(() => axiosClient.post('/payouts', data));
export const getMyCommissions = () => call(() => axiosClient.get('/partners/me/commissions'));
export const getMyCommissionBalance = () => call(() => axiosClient.get('/partners/me/balance'));
export const requestPayout = (data) => call(() => axiosClient.post('/partners/me/payout-requests', data));

// ---------- گزارش‌های فروش (فاز ۱۰) ----------
export const getSalesSummary = (params) => call(() => axiosClient.get('/sales/reports/dashboard', { params }));
export const getRevenueReport = (params) => call(() => axiosClient.get('/sales/reports/revenue', { params }));
export const getPartnerReport = (params) => call(() => axiosClient.get('/sales/reports/partners', { params }));
export const getAiMarginReport = (params) => call(() => axiosClient.get('/sales/reports/ai', { params }));

export const downloadSalesReport = async (report, format, params) => {
  try {
    const response = await axiosClient.get('/sales/reports/export', {
      params: { report, format, ...params },
      responseType: 'blob',
    });
    const href = URL.createObjectURL(response.data);
    const link = document.createElement('a');
    link.href = href;
    link.download = `sales-${report}.${format}`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(href);
  } catch (error) {
    throw toError(error, 'دریافت فایل انجام نشد.');
  }
};

// ---------- درخواست‌های همکاری (فاز ۱۱) ----------
export const getPartnerApplications = (params) => call(() => axiosClient.get('/partner-applications', { params }));
export const getPartnerApplication = (id) => call(() => axiosClient.get(`/partner-applications/${id}`));
export const approvePartnerApplication = (id, data) => call(() => axiosClient.post(`/partner-applications/${id}/approve`, data));
export const rejectPartnerApplication = (id, data) => call(() => axiosClient.post(`/partner-applications/${id}/reject`, data));
