import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import MissionRotationPage from '@/modules/rotation/pages/MissionRotationPage';
import SmsGatewayPage from '@/modules/admin/sms/SmsGatewayPage';

import LoginPage from '@/pages/auth/LoginPage';
import ChangePasswordPage from '@/pages/auth/ChangePasswordPage';
import SubscriptionRoute from './SubscriptionRoute';
import SubscriptionExpired from '@/pages/errors/SubscriptionExpired';
import DashboardPage from '@/pages/dashboard/DashboardPage';
import { useAuth } from '@/hooks';
import { getPlatformHome, isPartnerOnly, isPlatformUser } from '@/utils/authRedirect';
import OwnerDashboardPage from '@/modules/owner/OwnerDashboardPage';

import MissionReportPage from '@/pages/dashboard/reports/pages/missions';
import DriverReportPage from '@/pages/dashboard/reports/pages/drivers';
import VehicleReportPage from '@/pages/dashboard/reports/pages/vehicles';
import FleetReportPage from '@/pages/dashboard/reports/pages/fleet';
import FinancialReportPage from '@/pages/dashboard/reports/pages/financial';
import FBVReportPage from '@/pages/dashboard/reports/pages/financialbyvehicle';
import FuelCostReportPage from '@/pages/dashboard/reports/pages/fuelcosts';
import InsuranceReportPage from '@/pages/dashboard/reports/pages/insurance';
import ServiceReportPage from '@/pages/dashboard/reports/pages/services';
import DateRangeFinancialReportPage from '@/pages/dashboard/reports/pages/daterange';
import DateRangeFuelCostReportPage from '@/pages/dashboard/reports/pages/fuelcosts-date';
import InspectionReportPage from '@/pages/dashboard/reports/pages/inspection';
import ActivityReportPage from '@/pages/dashboard/reports/pages/activities';
import VehicleRequestReportPage from '@/pages/dashboard/reports/pages/vehicle-requests';
import TireReportPage from '@/pages/dashboard/reports/pages/tires';

import DashboardSearchProvider from '@/pages/dashboard/context/DashboardSearchProvider';
import DispatchLayout from '@/modules/dispatch/DispatchLayout';
import DriverAppLayout from '@/modules/drivers/carDisplay/DriverAppLayout';
import PartnerAppLayout from '@/modules/partnerPortal/app/PartnerAppLayout';
import PartnerInboxPage from '@/modules/partnerPortal/app/PartnerInboxPage';
import PartnerThreadPage from '@/modules/partnerPortal/app/PartnerThreadPage';
import PartnerMessagesAdminPage from '@/modules/admin/sales/partnerMessages/PartnerMessagesAdminPage';
import CustomerPartnerMessagesPage from '@/modules/partnerMessages/CustomerPartnerMessagesPage';
import DispatchMapPage from '@/modules/dispatch/pages/DispatchMapPage';
import DispatchInboxPage from '@/modules/dispatch/pages/DispatchInboxPage';
import DispatchConversationPage from '@/modules/dispatch/pages/DispatchConversationPage';

import {
  VehicleProvider,
  VehicleListPage,
  VehicleCreatePage,
  VehicleEditPage,
  DriverProvider,
  DriverListPage,
  DriverCreatePage,
  DriverEditPage,
  DriverMissionsPage,
  DriverMissionDetailPage,
  DriverMessagesPage,
  DriverFuelPage,
  TireProvider,
  TireListPage,
  TireCreatePage,
  TireEditPage,
  FuelCardProvider,
  FuelCardListPage,
  FuelCardCreatePage,
  FuelCardEditPage,
  FuelRecordProvider,
  FuelRecordListPage,
  FuelRecordCreatePage,
  FuelRecordEditPage,
  ExpenseTypeProvider,
  ExpenseTypeListPage,
  ExpenseTypeCreatePage,
  ExpenseTypeEditPage,
  ExpenseProvider,
  ExpenseListPage,
  ExpenseCreatePage,
  ExpenseEditPage,
  VendorProvider,
  VendorListPage,
  VendorCreatePage,
  VendorEditPage,
  ServiceTypeProvider,
  ServiceTypeListPage,
  ServiceTypeCreatePage,
  ServiceTypeEditPage,
  LocationProvider,
  LocationListPage,
  LocationCreatePage,
  LocationEditPage,
  MissionProvider,
  MissionListPage,
  MissionCreatePage,
  MissionEditPage,
  UserProvider,
  UserListPage,
  UserCreatePage,
  UserEditPage,
  AccidentProvider,
  AccidentListPage,
  AccidentCreatePage,
  AccidentEditPage,
  InsuranceProvider,
  InsuranceListPage,
  InsuranceCreatePage,
  InsuranceEditPage,
  InspectionProvider,
  InspectionListPage,
  InspectionCreatePage,
  InspectionEditPage,
  ServiceProvider,
  ServiceListPage,
  ServiceCreatePage,
  ServiceEditPage,
  TenantProvider,
  TenantListPage,
  BillingSettingsPage,
  AuditLogPage,
  PartnerListPage,
  PartnerCreatePage,
  PartnerDetailPage,
  LeadListPage,
  LeadCreatePage,
  LeadDetailPage,
  AttributionListPage,
  SalesPricingPage,
  SubscriptionListPage,
  AIPackagesPage,
  AICreditAccountsPage,
  InvoiceListPage,
  MyBillingPage,
  PaymentGatewaysPage,
  CommissionPage,
  SalesReportsPage,
  PartnerApplicationsPage,
  MyPartnerProfilePage,
  PartnerDashboardPage,
  TenantCreatePage,
  TenantEditPage,
  TenantAdminsPage,
} from '@/modules';

import { ImportHistoryPage } from '@/modules/dataImport';
import { OnboardingPage } from '@/modules/onboarding';
import { ExcelAssistantPage } from '@/modules/excelAssistant';
import { DemoDashboard } from '@/modules/demo';
import { HelpPage } from '@/modules/help';
import { TrafficFineListPage, TrafficFineCreatePage, TrafficFineEditPage } from '@/modules/trafficFines';
import { WaybillListPage, WaybillCreatePage, WaybillEditPage } from '@/modules/waybills';
import DriverWaybillPage from '@/modules/drivers/pages/DriverWaybillPage';
import TrafficFineReportPage from '@/pages/dashboard/reports/pages/traffic-fines';
import DemoLayout from '@/layouts/DemoLayout';
import {
  AIAnalyticsDashboardPage,
  AIAssistantPage,
  AIProviderSettingsPage,
  AIUsagePage,
  CostAnalyticsPage,
  FuelAnalyticsPage,
  MaintenanceAnalyticsPage,
  MissionAnalyticsPage,
} from '@/modules/aiAnalytics';

import MainLayout from '@/layouts/MainLayout';
import MarketingLayout from '@/layouts/MarketingLayout';
import {
  MARKETING_ENABLED,
  HomePage,
  FeaturesPage,
  PricingPage,
  PartnersPage,
  PartnerApplyPage,
  PartnerStatusPage,
  PartnerGuidePage,
  ContactPage,
  LegalPage,
} from '@/modules/marketing';
import ProtectedRoute from './ProtectedRoute';
import { COMMERCIAL_ENABLED } from '@/config/features';
import AIOrganizationPage from '@/modules/aiAnalytics/pages/AIOrganizationPage';
import RoutingSettingsPage from '@/modules/admin/routing/RoutingSettingsPage';
import CurrencySettingsPage from '@/modules/admin/currency/CurrencySettingsPage';
import ConversationalEntrySettingsPage from '@/modules/conversationalEntry/pages/ConversationalEntrySettingsPage';
import PermissionRoute from './PermissionRoute';
import GuestRoute from './GuestRoute';
import Forbidden from '@/pages/errors/Forbidden';

// ✅ بازاریاب داشبورد ناوگان ندارد؛ به پنل خودش برمی‌گردد
const PartnerAwareDashboard = () => {
  const { user } = useAuth();
  if (isPartnerOnly(user)) return <Navigate to="/partner" replace />;
  // ✅ مالک و مدیر فروش ناوگان ندارند: داشبورد ناوگان به داشبورد پلتفرم می‌رود
  if (isPlatformUser(user)) return <Navigate to={getPlatformHome(user)} replace />;
  return <DashboardPage />;
};

const AppRouter = () => {
  return (
    <BrowserRouter>
      <Routes>
        {/* ===== صفحه‌ی تجاری عمومی (نسخه‌ی اینترنت) — بدون ورود، جدا از چیدمان داشبورد =====
            با VITE_MARKETING_ENABLED=false (اینترانت)، «/» مستقیم به صفحه‌ی ورود می‌رود. */}
        {MARKETING_ENABLED ? (
          <Route element={<MarketingLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/features" element={<FeaturesPage />} />
            <Route path="/pricing" element={<PricingPage />} />
            <Route path="/partners" element={<PartnersPage />} />
            <Route path="/partners/apply" element={<PartnerApplyPage />} />
            <Route path="/partners/status" element={<PartnerStatusPage />} />
            <Route path="/partners/guide" element={<PartnerGuidePage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/privacy" element={<LegalPage kind="privacy" />} />
            <Route path="/terms" element={<LegalPage kind="terms" />} />
            {/* ثبت‌نام خودکار سازمان وجود ندارد ⇐ درخواست ثبت‌نام از صفحه‌ی تماس */}
            <Route path="/register" element={<Navigate to="/contact?topic=register" replace />} />
          </Route>
        ) : (
          <Route path="/" element={<Navigate to="/login" replace />} />
        )}

        <Route element={<GuestRoute />}>
          <Route path="/login" element={<LoginPage />} />
          <Route
            path="/force-change-password"
            element={<ChangePasswordPage />}
          />{' '}
          {/* ✅ اضافه شد */}
        </Route>

        {/* ===== دموی عمومی (تا ساخته شدن صفحه‌ی تجاری) — بدون ورود ===== */}
        <Route element={<DemoLayout />}>
          <Route path="/demo" element={<DemoDashboard />} />
        </Route>

        <Route path="/403" element={<Forbidden />} />
        <Route path="/subscription-expired" element={<SubscriptionExpired />} />
        <Route element={<ProtectedRoute />}>
          {/* ✅ اپ راننده؛ با حالت «مانیتور خودرو» (چیدمان افقی، متن بزرگ، رنگ شب) */}
          <Route element={<DriverAppLayout />}>
            <Route path="/driver/missions" element={<DriverMissionsPage />} />
            <Route
              path="/driver/missions/:id"
              element={<DriverMissionDetailPage />}
            />
            <Route path="/driver/messages" element={<DriverMessagesPage />} />
            <Route path="/driver/fuel" element={<DriverFuelPage />} />
            <Route path="/driver/waybills" element={<DriverWaybillPage />} />
          </Route>
        </Route>
        {/* ===== اپ دیسپچ (مدیر نقلیه / اپراتور): فقط نقشه و پیام با رانندگان ===== */}
        <Route element={<ProtectedRoute />}>
          <Route element={<SubscriptionRoute />}>
            <Route element={<DispatchLayout />}>
              <Route element={<PermissionRoute permission="Dispatch.View" />}>
                <Route path="/dispatch" element={<DispatchMapPage />} />
              </Route>
              <Route element={<PermissionRoute permission="DriverMessages.Send" />}>
                <Route path="/dispatch/messages" element={<DispatchInboxPage />} />
                <Route path="/dispatch/messages/:driverId" element={<DispatchConversationPage />} />
              </Route>
            </Route>
          </Route>
        </Route>
        {/* ===== اپ بازاریاب (PWA): داشبورد خود بازاریاب + پیام با پلتفرم و مشتریان ===== */}
        {COMMERCIAL_ENABLED && (
        <Route element={<ProtectedRoute />}>
          <Route element={<SubscriptionRoute />}>
            <Route element={<PermissionRoute permission="PartnerPortal.Access" />}>
              <Route element={<PartnerAppLayout />}>
                <Route path="/partner/app" element={<PartnerDashboardPage />} />
                <Route path="/partner/app/messages" element={<PartnerInboxPage />} />
                <Route path="/partner/app/messages/platform" element={<PartnerThreadPage />} />
                <Route path="/partner/app/messages/customer/:tenantId" element={<PartnerThreadPage />} />
              </Route>
            </Route>
          </Route>
        </Route>
        )}
        <Route element={<ProtectedRoute />}>
          <Route element={<SubscriptionRoute />}>
            <Route element={<MainLayout />}>
              <Route path="/dashboard" element={<PartnerAwareDashboard />} />
              <Route path="/change-password" element={<ChangePasswordPage />} />
              {/* ===== داشبورد مالک (سوپرادمین؛ سازمان سیستمیِ پلتفرم) ===== */}
              {COMMERCIAL_ENABLED && (
                <Route element={<PermissionRoute permission="Tenant.ManageAll" />}>
                  <Route path="/owner" element={<OwnerDashboardPage />} />
                </Route>
              )}
              {/* ===== راهنمای نرم‌افزار (موضوعات بر اساس مجوز کاربر فیلتر می‌شوند) ===== */}
              <Route path="/help" element={<HelpPage />} />
              {/* ===== راه‌اندازی اولیه و ورود اطلاعات از اکسل ===== */}
              <Route element={<PermissionRoute permission="Import.Execute" />}>
                <Route path="/onboarding" element={<OnboardingPage />} />
                <Route path="/imports/history" element={<ImportHistoryPage />} />
                <Route path="/imports/assistant" element={<ExcelAssistantPage />} />
              </Route>
              {/* ===== تحلیل هوشمند ناوگان (سرور سوییچ سازمان را هم بررسی می‌کند) ===== */}
              <Route element={<PermissionRoute permission="AIAnalytics.View" />}>
                <Route path="/ai-analytics" element={<AIAnalyticsDashboardPage />} />
                <Route path="/ai-analytics/fuel" element={<FuelAnalyticsPage />} />
                <Route path="/ai-analytics/maintenance" element={<MaintenanceAnalyticsPage />} />
                <Route path="/ai-analytics/missions" element={<MissionAnalyticsPage />} />
                <Route path="/ai-analytics/costs" element={<CostAnalyticsPage />} />
              </Route>
              <Route element={<PermissionRoute permission="AIAnalytics.Ask" />}>
                <Route path="/ai-analytics/assistant" element={<AIAssistantPage />} />
              </Route>
              <Route element={<PermissionRoute permission="AIUsage.View" />}>
                <Route path="/ai-analytics/usage" element={<AIUsagePage />} />
              </Route>
              <Route element={<PermissionRoute permission="AIProvider.Manage" />}>
                <Route path="/ai-analytics/providers" element={<AIProviderSettingsPage />} />
              </Route>
              {/* ✅ تنظیمات موتور مسیریابی (سوپرادمین؛ هر دو نسخه) */}
              <Route element={<PermissionRoute permission="Tenant.ManageAll" />}>
                <Route path="/admin/routing" element={<RoutingSettingsPage />} />
                {/* ✅ واحد پول: نام و نحوه‌ی نمایش مبالغ (سوپرادمین؛ هر دو نسخه) */}
                <Route path="/admin/currency" element={<CurrencySettingsPage />} />
                <Route path="/admin/conversational-entry" element={<ConversationalEntrySettingsPage />} />
              </Route>
              {!COMMERCIAL_ENABLED && (
                <Route element={<PermissionRoute permission="AIUsage.Manage" />}>
                  <Route path="/ai-analytics/organization" element={<AIOrganizationPage />} />
                </Route>
              )}
              {/* گزارش تغییرات (عمومی؛ در هر دو نسخه) */}
              <Route element={<PermissionRoute permission="AuditLog.View" />}>
                <Route path="/admin/sales/audit-log" element={<AuditLogPage />} />
              </Route>
              {/* ===== بخش تجاری (فقط نسخه‌ی اینترنت) ===== */}
              {COMMERCIAL_ENABLED && (
                <>
              {/* ===== درگاه پیامک (مالک پلتفرم) ===== */}
              <Route element={<PermissionRoute permission="Tenant.ManageAll" />}>
                <Route path="/admin/sms" element={<SmsGatewayPage />} />
              </Route>
              {/* ===== فروش و اشتراک (سطح پلتفرم) ===== */}
              <Route element={<PermissionRoute permission="BillingSettings.Manage" />}>
                <Route path="/admin/sales/settings" element={<BillingSettingsPage />} />
              </Route>
              <Route element={<PermissionRoute permission="SalesPartners.View" />}>
                <Route path="/admin/sales/partners" element={<PartnerListPage />} />
                <Route path="/admin/sales/partners/:id" element={<PartnerDetailPage />} />
                <Route path="/admin/sales/partner-applications" element={<PartnerApplicationsPage />} />
              </Route>
              <Route element={<PermissionRoute permission="SalesPartners.Create" />}>
                <Route path="/admin/sales/partners/create" element={<PartnerCreatePage />} />
              </Route>
              <Route element={<PermissionRoute permission="SalesLeads.View" />}>
                <Route path="/admin/sales/leads" element={<LeadListPage />} />
                <Route path="/admin/sales/leads/:id" element={<LeadDetailPage />} />
                <Route path="/admin/sales/companies" element={<AttributionListPage />} />
              </Route>
              <Route element={<PermissionRoute permission="SalesLeads.Create" />}>
                <Route path="/admin/sales/leads/create" element={<LeadCreatePage />} />
              </Route>
              <Route element={<PermissionRoute permission="Pricing.Manage" />}>
                <Route path="/admin/sales/pricing" element={<SalesPricingPage />} />
              </Route>
              <Route element={<PermissionRoute permission="Subscriptions.View" />}>
                <Route path="/admin/sales/subscriptions" element={<SubscriptionListPage />} />
                <Route path="/admin/sales/ai-credits" element={<AICreditAccountsPage />} />
              </Route>
              <Route element={<PermissionRoute permission="AiPackages.Manage" />}>
                <Route path="/admin/sales/ai-packages" element={<AIPackagesPage />} />
              </Route>
              <Route element={<PermissionRoute permission="Invoices.View" />}>
                <Route path="/admin/sales/invoices" element={<InvoiceListPage />} />
              </Route>
              <Route element={<PermissionRoute permission="PaymentGateways.Manage" />}>
                <Route path="/admin/sales/payment-gateways" element={<PaymentGatewaysPage />} />
              </Route>
              <Route element={<PermissionRoute permission="Commissions.View" />}>
                <Route path="/admin/sales/commissions" element={<CommissionPage />} />
              </Route>
              <Route element={<PermissionRoute permission="SalesReports.View" />}>
                <Route path="/admin/sales/reports" element={<SalesReportsPage />} />
              </Route>
              {/* ===== پیام بازاریابان: صندوق پلتفرم و صفحه‌ی مدیر سازمانِ مشتری ===== */}
              <Route element={<PermissionRoute permission="PartnerMessages.Manage" />}>
                <Route path="/admin/sales/partner-messages" element={<PartnerMessagesAdminPage />} />
              </Route>
              <Route element={<PermissionRoute permission="PartnerMessages.Customer" />}>
                <Route path="/partner-messages" element={<CustomerPartnerMessagesPage />} />
              </Route>
              <Route element={<PermissionRoute permission="Billing.ViewOwn" />}>
                <Route path="/billing" element={<MyBillingPage />} />
              </Route>
              {/* ===== پنل بازاریاب ===== */}
              <Route element={<PermissionRoute permission="PartnerPortal.Access" />}>
                <Route path="/partner" element={<MyPartnerProfilePage />} />
                <Route path="/partner/dashboard" element={<PartnerDashboardPage />} />
              </Route>
                </>
              )}
              {/* ===== گزارش‌ها ===== */}
              <Route element={<PermissionRoute permission="Report.View" />}>
                <Route
                  path="/reports/missions"
                  element={<MissionReportPage />}
                />
                <Route path="/reports/drivers" element={<DriverReportPage />} />
                <Route path="/reports/tires" element={<TireReportPage />} />
                <Route path="/reports/traffic-fines" element={<TrafficFineReportPage />} />
                <Route
                  path="/reports/vehicles"
                  element={<VehicleReportPage />}
                />
                <Route
                  path="/reports/latest-activities"
                  element={<ActivityReportPage />}
                />
                <Route
                  path="/reports/financial-date"
                  element={<DateRangeFinancialReportPage />}
                />
                <Route
                  path="/reports/fuelcost-date"
                  element={<DateRangeFuelCostReportPage />}
                />
                <Route
                  path="/reports/fleet"
                  element={
                    <DashboardSearchProvider>
                      <FleetReportPage />
                    </DashboardSearchProvider>
                  }
                />
                <Route
                  path="/reports/financial"
                  element={
                    <DashboardSearchProvider>
                      <FinancialReportPage />
                    </DashboardSearchProvider>
                  }
                />
                <Route
                  path="/reports/fbv"
                  element={
                    <DashboardSearchProvider>
                      <FBVReportPage />
                    </DashboardSearchProvider>
                  }
                />
                <Route
                  path="/reports/fuelcost"
                  element={
                    <DashboardSearchProvider>
                      <FuelCostReportPage />
                    </DashboardSearchProvider>
                  }
                />
                <Route
                  path="/reports/insurance"
                  element={
                    <DashboardSearchProvider>
                      <InsuranceReportPage />
                    </DashboardSearchProvider>
                  }
                />
                <Route
                  path="/reports/inspection"
                  element={
                    <DashboardSearchProvider>
                      <InspectionReportPage />
                    </DashboardSearchProvider>
                  }
                />
                <Route
                  path="/reports/service"
                  element={
                    <DashboardSearchProvider>
                      <ServiceReportPage />
                    </DashboardSearchProvider>
                  }
                />
              </Route>
              {/* ===== گزارش درخواست خودرو (درخواست‌های همه‌ی کاربران ⇐ مجوز مدیر نقلیه) ===== */}
              <Route
                element={<PermissionRoute permission="VehicleRequest.Manage" />}
              >
                <Route
                  path="/reports/vehicle-requests"
                  element={<VehicleRequestReportPage />}
                />
              </Route>
              {/* ===== خودروها ===== */}
              <Route element={<PermissionRoute permission="Vehicle.View" />}>
                <Route
                  path="/fleet/vehicles"
                  element={
                    <VehicleProvider>
                      <VehicleListPage />
                    </VehicleProvider>
                  }
                />
                <Route
                  path="/fleet/vehicles/edit/:id"
                  element={
                    <VehicleProvider>
                      <VehicleEditPage />
                    </VehicleProvider>
                  }
                />
              </Route>
              <Route element={<PermissionRoute permission="Vehicle.Create" />}>
                <Route
                  path="/fleet/vehicles/create"
                  element={
                    <VehicleProvider>
                      <VehicleCreatePage />
                    </VehicleProvider>
                  }
                />
              </Route>
              {/* ===== رانندگان ===== */}
              <Route element={<PermissionRoute permission="Driver.View" />}>
                <Route
                  path="/drivers"
                  element={
                    <DriverProvider>
                      <DriverListPage />
                    </DriverProvider>
                  }
                />
                <Route
                  path="/drivers/edit/:id"
                  element={
                    <DriverProvider>
                      <DriverEditPage />
                    </DriverProvider>
                  }
                />
              </Route>
              <Route element={<PermissionRoute permission="Driver.Create" />}>
                <Route
                  path="/drivers/create"
                  element={
                    <DriverProvider>
                      <DriverCreatePage />
                    </DriverProvider>
                  }
                />
              </Route>
              {/* ===== تایر ===== */}
              <Route element={<PermissionRoute permission="Tire.View" />}>
                <Route
                  path="/tires"
                  element={
                    <TireProvider>
                      <TireListPage />
                    </TireProvider>
                  }
                />
                <Route
                  path="/tires/edit/:id"
                  element={
                    <TireProvider>
                      <TireEditPage />
                    </TireProvider>
                  }
                />
              </Route>
              <Route element={<PermissionRoute permission="Tire.Create" />}>
                <Route
                  path="/tires/create"
                  element={
                    <TireProvider>
                      <TireCreatePage />
                    </TireProvider>
                  }
                />
              </Route>
              {/* ===== کارت سوخت ===== */}
              <Route element={<PermissionRoute permission="FuelCard.View" />}>
                <Route
                  path="/fuelcards"
                  element={
                    <FuelCardProvider>
                      <FuelCardListPage />
                    </FuelCardProvider>
                  }
                />
                <Route
                  path="/fuelcards/edit/:id"
                  element={
                    <FuelCardProvider>
                      <FuelCardEditPage />
                    </FuelCardProvider>
                  }
                />
              </Route>
              <Route element={<PermissionRoute permission="FuelCard.Create" />}>
                <Route
                  path="/fuelcards/create"
                  element={
                    <FuelCardProvider>
                      <FuelCardCreatePage />
                    </FuelCardProvider>
                  }
                />
              </Route>
              {/* ===== سوخت‌گیری ===== */}
              <Route element={<PermissionRoute permission="FuelRecord.View" />}>
                <Route
                  path="/fuelrecords"
                  element={
                    <FuelRecordProvider>
                      <FuelRecordListPage />
                    </FuelRecordProvider>
                  }
                />
                <Route
                  path="/fuelrecords/edit/:id"
                  element={
                    <FuelRecordProvider>
                      <FuelRecordEditPage />
                    </FuelRecordProvider>
                  }
                />
              </Route>
              <Route
                element={<PermissionRoute permission="FuelRecord.Create" />}
              >
                <Route
                  path="/fuelrecords/create"
                  element={
                    <FuelRecordProvider>
                      <FuelRecordCreatePage />
                    </FuelRecordProvider>
                  }
                />
              </Route>
              {/* ===== نوع هزینه ===== */}
              <Route
                element={<PermissionRoute permission="ExpenseType.View" />}
              >
                <Route
                  path="/expensetypes"
                  element={
                    <ExpenseTypeProvider>
                      <ExpenseTypeListPage />
                    </ExpenseTypeProvider>
                  }
                />
                <Route
                  path="/expensetypes/edit/:id"
                  element={
                    <ExpenseTypeProvider>
                      <ExpenseTypeEditPage />
                    </ExpenseTypeProvider>
                  }
                />
              </Route>
              <Route
                element={<PermissionRoute permission="ExpenseType.Create" />}
              >
                <Route
                  path="/expensetypes/create"
                  element={
                    <ExpenseTypeProvider>
                      <ExpenseTypeCreatePage />
                    </ExpenseTypeProvider>
                  }
                />
              </Route>
              {/* ===== هزینه‌ها ===== */}
              <Route element={<PermissionRoute permission="Expense.View" />}>
                <Route
                  path="/expenses"
                  element={
                    <ExpenseProvider>
                      <ExpenseListPage />
                    </ExpenseProvider>
                  }
                />
                <Route
                  path="/expenses/edit/:id"
                  element={
                    <ExpenseProvider>
                      <ExpenseEditPage />
                    </ExpenseProvider>
                  }
                />
              </Route>
              <Route element={<PermissionRoute permission="Expense.Create" />}>
                <Route
                  path="/expenses/create"
                  element={
                    <ExpenseProvider>
                      <ExpenseCreatePage />
                    </ExpenseProvider>
                  }
                />
              </Route>
              {/* ===== تامین‌کننده ===== */}
              <Route element={<PermissionRoute permission="Vendor.View" />}>
                <Route
                  path="/vendors"
                  element={
                    <VendorProvider>
                      <VendorListPage />
                    </VendorProvider>
                  }
                />
                <Route
                  path="/vendors/edit/:id"
                  element={
                    <VendorProvider>
                      <VendorEditPage />
                    </VendorProvider>
                  }
                />
              </Route>
              <Route element={<PermissionRoute permission="Vendor.Create" />}>
                <Route
                  path="/vendors/create"
                  element={
                    <VendorProvider>
                      <VendorCreatePage />
                    </VendorProvider>
                  }
                />
              </Route>
              {/* ===== نوع سرویس ===== */}
              <Route
                element={<PermissionRoute permission="ServiceType.View" />}
              >
                <Route
                  path="/servicetypes"
                  element={
                    <ServiceTypeProvider>
                      <ServiceTypeListPage />
                    </ServiceTypeProvider>
                  }
                />
                <Route
                  path="/servicetypes/edit/:id"
                  element={
                    <ServiceTypeProvider>
                      <ServiceTypeEditPage />
                    </ServiceTypeProvider>
                  }
                />
              </Route>
              <Route
                element={<PermissionRoute permission="ServiceType.Create" />}
              >
                <Route
                  path="/servicetypes/create"
                  element={
                    <ServiceTypeProvider>
                      <ServiceTypeCreatePage />
                    </ServiceTypeProvider>
                  }
                />
              </Route>
              {/* ===== مکان ===== */}
              <Route element={<PermissionRoute permission="Location.View" />}>
                <Route
                  path="/locations"
                  element={
                    <LocationProvider>
                      <LocationListPage />
                    </LocationProvider>
                  }
                />
                <Route
                  path="/locations/edit/:id"
                  element={
                    <LocationProvider>
                      <LocationEditPage />
                    </LocationProvider>
                  }
                />
                <Route
                  path="/locations/create"
                  element={
                    <LocationProvider>
                      <LocationCreatePage />
                    </LocationProvider>
                  }
                />
              </Route>
              {/* ===== نوبت‌دهی مأموریت ===== */}
              <Route element={<PermissionRoute permission="Rotation.View" />}>
                <Route path="/missions/rotation" element={<MissionRotationPage />} />
              </Route>
              {/* ===== ماموریت‌ها ===== */}
              <Route element={<PermissionRoute permission="Mission.View" />}>
                <Route
                  path="/missions"
                  element={
                    <MissionProvider>
                      <MissionListPage />
                    </MissionProvider>
                  }
                />
                <Route
                  path="/missions/edit/:id"
                  element={
                    <MissionProvider>
                      <MissionEditPage />
                    </MissionProvider>
                  }
                />
                <Route
                  path="/missions/create"
                  element={
                    <MissionProvider>
                      <MissionCreatePage />
                    </MissionProvider>
                  }
                />
              </Route>
              {/* ===== کاربران ===== */}
              <Route element={<PermissionRoute permission="User.View" />}>
                <Route
                  path="/admin/users"
                  element={
                    <UserProvider>
                      <UserListPage />
                    </UserProvider>
                  }
                />
                <Route
                  path="/admin/users/edit/:id"
                  element={
                    <UserProvider>
                      <UserEditPage />
                    </UserProvider>
                  }
                />
              </Route>
              <Route element={<PermissionRoute permission="User.Create" />}>
                <Route
                  path="/admin/users/create"
                  element={
                    <UserProvider>
                      <UserCreatePage />
                    </UserProvider>
                  }
                />
              </Route>
              // AppRouter.jsx
              <Route element={<PermissionRoute permission="Accident.View" />}>
                <Route
                  path="/accidents"
                  element={
                    <AccidentProvider>
                      <AccidentListPage />
                    </AccidentProvider>
                  }
                />
                <Route
                  path="/accidents/edit/:id"
                  element={
                    <AccidentProvider>
                      <AccidentEditPage />
                    </AccidentProvider>
                  }
                />
              </Route>
              <Route element={<PermissionRoute permission="Accident.Create" />}>
                <Route
                  path="/accidents/create"
                  element={
                    <AccidentProvider>
                      <AccidentCreatePage />
                    </AccidentProvider>
                  }
                />
              </Route>
              {/* ===== جرایم رانندگی ===== */}
              <Route element={<PermissionRoute permission="TrafficFine.View" />}>
                <Route path="/traffic-fines" element={<TrafficFineListPage />} />
                <Route path="/traffic-fines/edit/:id" element={<TrafficFineEditPage />} />
              </Route>
              <Route element={<PermissionRoute permission="TrafficFine.Create" />}>
                <Route path="/traffic-fines/create" element={<TrafficFineCreatePage />} />
              </Route>
              {/* ===== بارنامه (افزونه‌ی سازمان؛ سرور هم خاموش بودن افزونه را رد می‌کند) ===== */}
              <Route element={<PermissionRoute permission="Waybill.View" />}>
                <Route path="/waybills" element={<WaybillListPage />} />
                <Route path="/waybills/edit/:id" element={<WaybillEditPage />} />
              </Route>
              <Route element={<PermissionRoute permission="Waybill.Create" />}>
                <Route path="/waybills/create" element={<WaybillCreatePage />} />
              </Route>
              <Route element={<PermissionRoute permission="Mission.View" />}>
                <Route
                  path="/insurances"
                  element={
                    <InsuranceProvider>
                      <InsuranceListPage />
                    </InsuranceProvider>
                  }
                />
                <Route
                  path="/insurances/edit/:id"
                  element={
                    <InsuranceProvider>
                      <InsuranceEditPage />
                    </InsuranceProvider>
                  }
                />
              </Route>
              <Route element={<PermissionRoute permission="Mission.Create" />}>
                <Route
                  path="/insurances/create"
                  element={
                    <InsuranceProvider>
                      <InsuranceCreatePage />
                    </InsuranceProvider>
                  }
                />
              </Route>
              <Route element={<PermissionRoute permission="Mission.View" />}>
                <Route
                  path="/inspections"
                  element={
                    <InspectionProvider>
                      <InspectionListPage />
                    </InspectionProvider>
                  }
                />
                <Route
                  path="/inspections/edit/:id"
                  element={
                    <InspectionProvider>
                      <InspectionEditPage />
                    </InspectionProvider>
                  }
                />
              </Route>
              <Route element={<PermissionRoute permission="Mission.Create" />}>
                <Route
                  path="/inspections/create"
                  element={
                    <InspectionProvider>
                      <InspectionCreatePage />
                    </InspectionProvider>
                  }
                />
              </Route>
              <Route
                element={<PermissionRoute permission="VehicleService.View" />}
              >
                <Route
                  path="/services"
                  element={
                    <ServiceProvider>
                      <ServiceListPage />
                    </ServiceProvider>
                  }
                />
                <Route
                  path="/services/edit/:id"
                  element={
                    <ServiceProvider>
                      <ServiceEditPage />
                    </ServiceProvider>
                  }
                />
              </Route>
              <Route
                element={<PermissionRoute permission="VehicleService.Create" />}
              >
                <Route
                  path="/services/create"
                  element={
                    <ServiceProvider>
                      <ServiceCreatePage />
                    </ServiceProvider>
                  }
                />
              </Route>
              <Route
                element={<PermissionRoute permission="Tenant.ManageAll" />}
              >
                <Route
                  path="/admin/tenants"
                  element={
                    <TenantProvider>
                      <TenantListPage />
                    </TenantProvider>
                  }
                />
                <Route
                  path="/admin/tenants/create"
                  element={
                    <TenantProvider>
                      <TenantCreatePage />
                    </TenantProvider>
                  }
                />
                <Route
                  path="/admin/tenants/edit/:id"
                  element={
                    <TenantProvider>
                      <TenantEditPage />
                    </TenantProvider>
                  }
                />
                <Route
                  path="/admin/tenants/admins"
                  element={
                    <TenantProvider>
                      <TenantAdminsPage />
                    </TenantProvider>
                  }
                />
              </Route>
            </Route>
          </Route>
        </Route>

        <Route path="*" element={<LoginPage />} />
      </Routes>
    </BrowserRouter>
  );
};

export default AppRouter;
