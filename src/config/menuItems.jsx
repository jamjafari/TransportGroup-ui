import DashboardIcon from '@mui/icons-material/Dashboard';
import MarkEmailUnreadIcon from '@mui/icons-material/MarkEmailUnread';
import ChangeCircleIcon from '@mui/icons-material/ChangeCircle';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import SmsOutlinedIcon from '@mui/icons-material/SmsOutlined';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import PeopleIcon from '@mui/icons-material/People';
import AlbumIcon from '@mui/icons-material/Album';
import LocalGasStationIcon from '@mui/icons-material/LocalGasStation';
import CreditCardIcon from '@mui/icons-material/CreditCard';
import PaymentsIcon from '@mui/icons-material/Payments';
import CategoryIcon from '@mui/icons-material/Category';
import StoreIcon from '@mui/icons-material/Store';
import BuildIcon from '@mui/icons-material/Build';
import PlaceIcon from '@mui/icons-material/Place';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import AssessmentIcon from '@mui/icons-material/Assessment';
import RequestQuoteIcon from '@mui/icons-material/RequestQuote';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import CarCrashIcon from '@mui/icons-material/CarCrash';
import FactCheckIcon from '@mui/icons-material/FactCheck';
import RocketLaunchIcon from '@mui/icons-material/RocketLaunch';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import PsychologyIcon from '@mui/icons-material/Psychology';
import InsightsIcon from '@mui/icons-material/Insights';
import DataUsageIcon from '@mui/icons-material/DataUsage';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import SupportAgentIcon from '@mui/icons-material/SupportAgent';
import ForumIcon from '@mui/icons-material/Forum';
import SpaceDashboardIcon from '@mui/icons-material/SpaceDashboard';
import BusinessIcon from '@mui/icons-material/Business';
import BadgeOutlinedIcon from '@mui/icons-material/BadgeOutlined';
import InstallMobileIcon from '@mui/icons-material/InstallMobile';
import GavelIcon from '@mui/icons-material/Gavel';
import StorefrontIcon from '@mui/icons-material/Storefront';
import TuneIcon from '@mui/icons-material/Tune';
import ManageHistoryIcon from '@mui/icons-material/ManageHistory';
import HandshakeIcon from '@mui/icons-material/Handshake';
import Diversity3Icon from '@mui/icons-material/Diversity3';
import BadgeIcon from '@mui/icons-material/Badge';
import ContactPhoneIcon from '@mui/icons-material/ContactPhone';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import ApartmentIcon from '@mui/icons-material/Apartment';
import PriceChangeIcon from '@mui/icons-material/PriceChange';
import CardMembershipIcon from '@mui/icons-material/CardMembership';

// Report Icons
import RouteIcon from '@mui/icons-material/Route';
import DirectionsCarFilledIcon from '@mui/icons-material/DirectionsCarFilled';
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';
import LocalGasStationOutlinedIcon from '@mui/icons-material/LocalGasStationOutlined';
import SecurityIcon from '@mui/icons-material/Security';
import BuildCircleIcon from '@mui/icons-material/BuildCircle';
import HistoryIcon from '@mui/icons-material/History';
import CarRentalIcon from '@mui/icons-material/CarRental';
import TireRepairIcon from '@mui/icons-material/TireRepair';
import AltRouteIcon from '@mui/icons-material/AltRoute';
import RecordVoiceOverIcon from '@mui/icons-material/RecordVoiceOver';

export const menuItems = [
  {
    id: 'dashboard',
    label: 'داشبورد',
    icon: <DashboardIcon />,
    path: '/dashboard',
  },
  {
    id: 'onboarding',
    label: 'راه‌اندازی اولیه',
    icon: <RocketLaunchIcon />,
    path: '/onboarding',
    permission: 'Import.Execute',
  },

  // =========================================================
  // هوش مصنوعی: تحلیل هوشمند ناوگان (فقط اگر برای سازمان روشن باشد)
  // =========================================================
  {
    id: 'ai-group',
    label: 'هوش مصنوعی',
    icon: <PsychologyIcon />,
    feature: 'aiAnalytics',
    children: [
      { id: 'ai-dashboard', label: 'داشبورد تحلیل هوشمند', icon: <InsightsIcon fontSize="small" />, path: '/ai-analytics', permission: 'AIAnalytics.View' },
      { id: 'ai-assistant', label: 'دستیار هوشمند ناوگان', icon: <AutoAwesomeIcon fontSize="small" />, path: '/ai-analytics/assistant', permission: 'AIAnalytics.Ask' },
      { id: 'ai-fuel', label: 'تحلیل سوخت', icon: <LocalGasStationOutlinedIcon fontSize="small" />, path: '/ai-analytics/fuel', permission: 'AIAnalytics.View' },
      { id: 'ai-maintenance', label: 'تحلیل نگهداری و تعمیرات', icon: <BuildCircleIcon fontSize="small" />, path: '/ai-analytics/maintenance', permission: 'AIAnalytics.View' },
      { id: 'ai-missions', label: 'تحلیل مأموریت‌ها', icon: <RouteIcon fontSize="small" />, path: '/ai-analytics/missions', permission: 'AIAnalytics.View' },
      { id: 'ai-costs', label: 'تحلیل هزینه‌ها', icon: <AccountBalanceIcon fontSize="small" />, path: '/ai-analytics/costs', permission: 'AIAnalytics.View' },
      { id: 'ai-usage', label: 'مصرف و سقف هوش مصنوعی', icon: <DataUsageIcon fontSize="small" />, path: '/ai-analytics/usage', permission: 'AIUsage.View' },
    ],
  },

  // =========================================================
  // مدیریت کاربران
  // =========================================================

  {
    id: 'admin-users',
    label: 'مدیریت کاربران',
    icon: <AdminPanelSettingsIcon />,
    path: '/admin/users',
    permission: 'User.View',
  },
  {
    id: 'admin-tenants',
    label: 'مدیریت سازمانها',
    icon: <AdminPanelSettingsIcon />,
    path: '/admin/tenants',
    permission: 'Tenant.ManageAll',
  },
  // ✅ فقط اینترانت: روشن/خاموش هوش مصنوعی سازمان (در اینترنت روی صفحه‌ی «اشتراک و صورت‌حساب» است)
  {
    id: 'ai-organization',
    commercial: false,
    label: 'هوش مصنوعی سازمان',
    icon: <PsychologyIcon />,
    path: '/ai-analytics/organization',
    permission: 'AIUsage.Manage',
  },
  {
    id: 'admin-routing',
    label: 'تنظیمات مسیریابی',
    icon: <AltRouteIcon />,
    path: '/admin/routing',
    permission: 'Tenant.ManageAll',
  },
  {
    id: 'admin-currency',
    label: 'واحد پول',
    icon: <PaymentsIcon />,
    path: '/admin/currency',
    permission: 'Tenant.ManageAll',
  },
  {
    id: 'admin-conversational-entry',
    label: 'ورود با گفتگو',
    icon: <RecordVoiceOverIcon />,
    path: '/admin/conversational-entry',
    permission: 'Tenant.ManageAll',
  },
  {
    id: 'admin-ai-providers',
    label: 'تنظیمات هوش مصنوعی',
    icon: <PsychologyIcon />,
    path: '/ai-analytics/providers',
    permission: 'AIProvider.Manage',
  },

  // =========================================================
  // فروش و اشتراک (سطح پلتفرم: سوپرادمین و مدیر فروش)
  // =========================================================
  {
    id: 'sales-group',
    commercial: true,
    label: 'فروش و اشتراک',
    icon: <StorefrontIcon />,
    children: [
      { id: 'sales-reports', label: 'داشبورد و گزارش‌های فروش', icon: <InsightsIcon fontSize="small" />, path: '/admin/sales/reports', permission: 'SalesReports.View' },
      { id: 'sales-subscriptions', label: 'اشتراک‌ها', icon: <CardMembershipIcon fontSize="small" />, path: '/admin/sales/subscriptions', permission: 'Subscriptions.View' },
      { id: 'sales-ai-credits', label: 'اعتبار هوش مصنوعی', icon: <DataUsageIcon fontSize="small" />, path: '/admin/sales/ai-credits', permission: 'Subscriptions.View' },
      { id: 'sales-ai-packages', label: 'بسته‌ها و نرخ اعتبار', icon: <AutoAwesomeIcon fontSize="small" />, path: '/admin/sales/ai-packages', permission: 'AiPackages.Manage' },
      { id: 'sales-invoices', label: 'فاکتورها و پرداخت‌ها', icon: <ReceiptLongIcon fontSize="small" />, path: '/admin/sales/invoices', permission: 'Invoices.View' },
      { id: 'sales-gateways', label: 'درگاه‌های پرداخت', icon: <PaymentsIcon fontSize="small" />, path: '/admin/sales/payment-gateways', permission: 'PaymentGateways.Manage' },
      { id: 'sales-pricing', label: 'پلن‌ها و قیمت', icon: <PriceChangeIcon fontSize="small" />, path: '/admin/sales/pricing', permission: 'Pricing.Manage' },
      { id: 'sales-settings', label: 'تنظیمات فروش و صورت‌حساب', icon: <TuneIcon fontSize="small" />, path: '/admin/sales/settings', permission: 'BillingSettings.Manage' },
      { id: 'sales-audit-log', label: 'تاریخچه‌ی تغییرات', icon: <ManageHistoryIcon fontSize="small" />, path: '/admin/sales/audit-log', permission: 'AuditLog.View' },
    ],
  },

  // =========================================================
  // بازاریابان (سطح پلتفرم): فهرست، درخواست همکاری، سرنخ، شرکت‌های معرفی‌شده، پورسانت و پیام
  // =========================================================
  {
    id: 'partners-group',
    commercial: true,
    label: 'بازاریابان',
    icon: <Diversity3Icon />,
    children: [
      { id: 'sales-partners', label: 'فهرست بازاریابان', icon: <HandshakeIcon fontSize="small" />, path: '/admin/sales/partners', permission: 'SalesPartners.View' },
      { id: 'sales-partner-applications', label: 'درخواست‌های همکاری', icon: <PersonAddIcon fontSize="small" />, path: '/admin/sales/partner-applications', permission: 'SalesPartners.View' },
      { id: 'sales-leads', label: 'سرنخ‌ها', icon: <ContactPhoneIcon fontSize="small" />, path: '/admin/sales/leads', permission: 'SalesLeads.View' },
      { id: 'sales-companies', label: 'شرکت‌های معرفی‌شده', icon: <ApartmentIcon fontSize="small" />, path: '/admin/sales/companies', permission: 'SalesLeads.View' },
      { id: 'sales-commissions', label: 'پورسانت‌ها و تسویه', icon: <HandshakeIcon fontSize="small" />, path: '/admin/sales/commissions', permission: 'Commissions.View' },
      { id: 'sales-partner-messages', label: 'پیام بازاریابان', icon: <ForumIcon fontSize="small" />, path: '/admin/sales/partner-messages', permission: 'PartnerMessages.Manage' },
    ],
  },

  // =========================================================
  // صورتحساب شرکت (مدیر سازمان)
  // =========================================================
  {
    id: 'billing-group',
    commercial: true,
    label: 'صورت‌حساب',
    icon: <CreditCardIcon />,
    children: [
      { id: 'billing', label: 'اشتراک و صورت‌حساب', icon: <ReceiptLongIcon fontSize="small" />, path: '/billing', permission: 'Billing.ViewOwn' },
      { id: 'partner-messages', commercial: true, label: 'پیام با بازاریاب', icon: <ForumIcon fontSize="small" />, path: '/partner-messages', permission: 'PartnerMessages.Customer' },
    ],
  },

  // =========================================================
  // ناوگان
  // =========================================================

  {
    id: 'master-data',
    label: 'داده‌های پایه',
    icon: <StoreIcon />,
    children: [
      {
        id: 'locations',
        label: 'مکان',
        icon: <PlaceIcon fontSize="small" />,
        path: '/locations',
        permission: 'Location.View',
      },
      {
        id: 'vendors',
        label: 'تامین‌کننده',
        icon: <StoreIcon fontSize="small" />,
        path: '/vendors',
        permission: 'Vendor.View',
      },
      {
        id: 'serviceTypes',
        label: 'نوع سرویس',
        icon: <BuildIcon fontSize="small" />,
        path: '/serviceTypes',
        permission: 'ServiceType.View',
      },
      {
        id: 'excel-assistant',
        label: 'دستیار هوشمند ورود اطلاعات',
        icon: <AutoAwesomeIcon fontSize="small" />,
        path: '/imports/assistant',
        permission: 'Import.Execute',
      },
      {
        id: 'import-history',
        label: 'سابقه ورود اطلاعات',
        icon: <UploadFileIcon fontSize="small" />,
        path: '/imports/history',
        permission: 'Import.Execute',
      },
    ],
  },
  {
    id: 'fleet',
    label: 'ناوگان',
    icon: <DirectionsCarIcon />,
    children: [
      {
        id: 'drivers',
        label: 'رانندگان',
        icon: <PeopleIcon fontSize="small" />,
        path: '/drivers',
        permission: 'Driver.View',
      },
      {
        id: 'fleet-vehicles',
        label: 'خودروها',
        icon: <DirectionsCarIcon fontSize="small" />,
        path: '/fleet/vehicles',
        permission: 'Vehicle.View',
      },
      {
        id: 'tires',
        label: 'تایر',
        icon: <AlbumIcon fontSize="small" />,
        path: '/tires',
        permission: 'Tire.View',
      },
      {
        id: 'insurances',
        label: 'بیمه',
        icon: <CreditCardIcon fontSize="small" />,
        path: '/insurances',
        permission: 'Mission.View',
      },
      {
        id: 'inspections',
        label: 'معاینه فنی',
        icon: <FactCheckIcon fontSize="small" />,
        path: '/inspections',
        permission: 'Mission.View',
      },
      {
        id: 'missions',
        label: 'ماموریت‌ها',
        icon: <LocalShippingIcon />,
        path: '/missions',
        permission: 'Mission.View',
      },
      {
        id: 'mission-rotation',
        label: 'نوبت‌دهی مأموریت',
        icon: <ChangeCircleIcon />,
        path: '/missions/rotation',
        permission: 'Rotation.View',
      },
      {
        id: 'waybills',
        label: 'بارنامه‌ها',
        icon: <ReceiptLongIcon />,
        path: '/waybills',
        permission: 'Waybill.View',
        // افزونه‌ی سازمان: فقط وقتی سوپرادمین برای سازمان روشن کرده باشد
        feature: 'waybills',
      },
      {
        id: 'services',
        label: 'سرویس خودرو',
        icon: <BuildIcon fontSize="small" />,
        path: '/services',
        permission: 'VehicleService.View',
      },
      {
        id: 'accidents',
        label: 'تصادفات',
        icon: <CarCrashIcon fontSize="small" />,
        path: '/accidents',
        permission: 'Accident.View',
      },
      {
        id: 'traffic-fines',
        label: 'جرایم رانندگی',
        icon: <GavelIcon fontSize="small" />,
        path: '/traffic-fines',
        permission: 'TrafficFine.View',
      },
    ],
  },

  // =========================================================
  // سوخت
  // =========================================================

  {
    id: 'fuel',
    label: 'سوخت',
    icon: <LocalGasStationIcon />,
    children: [
      {
        id: 'fuelcards',
        label: 'کارت سوخت',
        icon: <CreditCardIcon fontSize="small" />,
        path: '/fuelcards',
        permission: 'FuelCard.View',
      },

      {
        id: 'fuelrecords',
        label: 'سوخت‌گیری',
        icon: <LocalGasStationIcon fontSize="small" />,
        path: '/fuelrecords',
        permission: 'FuelRecord.View',
      },
    ],
  },

  // =========================================================
  // هزینه‌ها
  // =========================================================

  {
    id: 'expenses-group',
    label: 'هزینه‌ها',
    icon: <ReceiptLongIcon />,
    children: [
      {
        id: 'expensetypes',
        label: 'نوع هزینه',
        icon: <CategoryIcon fontSize="small" />,
        path: '/expensetypes',
        permission: 'ExpenseType.View',
      },
      {
        id: 'expenses',
        label: 'هزینه جدید',
        icon: <ReceiptLongIcon fontSize="small" />,
        path: '/expenses',
        permission: 'Expense.View',
      },
    ],
  },

  // =========================================================
  // ماموریت‌ها
  // =========================================================

  // =========================================================
  // داده‌های پایه
  // =========================================================


  // =========================================================
  // تصادفات
  // =========================================================

  // =========================================================
  // گزارش‌ها
  // =========================================================

  // ✅ گزارش‌ها در دو گروه، تا با باز شدن یکی (آکاردئون) سایدبار بلند و اسکرول‌دار نشود
  {
    id: 'reports-fleet-group',
    label: 'گزارش‌های ناوگان',
    icon: <AssessmentIcon />,
    permission: 'Report.View',

    children: [
      {
        id: 'reports-missions',
        label: 'ماموریت‌ها',
        icon: <RouteIcon fontSize="small" />,
        path: '/reports/missions',
      },

      {
        id: 'reports-drivers',
        label: 'رانندگان',
        icon: <PeopleIcon fontSize="small" />,
        path: '/reports/drivers',
      },

      {
        id: 'reports-vehicles',
        label: 'خودروها',
        icon: <DirectionsCarFilledIcon fontSize="small" />,
        path: '/reports/vehicles',
      },

      {
        id: 'reports-tires',
        label: 'تایرها',
        icon: <TireRepairIcon fontSize="small" />,
        path: '/reports/tires',
      },

      {
        id: 'reports-fleet',
        label: 'ناوگان',
        icon: <DirectionsCarIcon fontSize="small" />,
        path: '/reports/fleet',
      },

      {
        id: 'reports-inspection',
        label: 'معاینه فنی',
        icon: <FactCheckIcon fontSize="small" />,
        path: '/reports/inspection',
      },

      {
        id: 'reports-traffic-fines',
        label: 'جرایم رانندگی',
        icon: <GavelIcon fontSize="small" />,
        path: '/reports/traffic-fines',
      },

      {
        id: 'reports-latest',
        label: 'آخرین فعالیت‌ها',
        icon: <HistoryIcon fontSize="small" />,
        path: '/reports/latest-activities',
      },

      {
        id: 'reports-vehicle-requests',
        label: 'درخواست‌های خودرو',
        icon: <CarRentalIcon fontSize="small" />,
        path: '/reports/vehicle-requests',
        // درخواست‌های همه‌ی کاربران ⇐ فقط مدیر نقلیه؛ و فقط وقتی قابلیت برای سازمان فعال است
        permission: 'VehicleRequest.Manage',
        feature: 'vehicleRequests',
      },
    ],
  },

  {
    id: 'reports-financial-group',
    label: 'گزارش‌های مالی',
    icon: <RequestQuoteIcon />,
    permission: 'Report.View',

    children: [
      {
        id: 'reports-financial',
        label: 'مالی',
        icon: <AccountBalanceIcon fontSize="small" />,
        path: '/reports/financial',
      },

      {
        id: 'reports-fuelcost',
        label: 'هزینه سوخت',
        icon: <LocalGasStationOutlinedIcon fontSize="small" />,
        path: '/reports/fuelcost',
      },

      {
        id: 'reports-insurance',
        label: 'بیمه',
        icon: <SecurityIcon fontSize="small" />,
        path: '/reports/insurance',
      },

      {
        id: 'reports-service',
        label: 'سرویس‌ها',
        icon: <BuildCircleIcon fontSize="small" />,
        path: '/reports/service',
      },
    ],
  },

  // ✅ اپ دیسپچ: نقشه‌ی زنده و پیام با رانندگان (روی گوشی نصب‌شدنی)
  {
    id: 'dispatch',
    label: 'اپ دیسپچ (نقشه و پیام)',
    icon: <SupportAgentIcon />,
    path: '/dispatch',
    permission: 'Dispatch.View',
  },

  {
    id: 'help',
    label: 'راهنمای نرم‌افزار',
    icon: <HelpOutlineIcon />,
    path: '/help',
  },
];

// =========================================================
// منوی مالک و کارکنان پلتفرم (سوپرادمین، مدیر فروش) — بدون ناوگان، سوخت، هزینه و گزارش‌های ناوگان
// همان آیتم‌های منوی اصلی استفاده می‌شوند تا مسیر و مجوز دو جا تعریف نشود
// =========================================================
const pick = (id, overrides = {}) => ({ ...menuItems.find((item) => item.id === id), ...overrides });

export const ownerMenuItems = [
  { id: 'owner-dashboard', commercial: true, label: 'داشبورد مالک', icon: <SpaceDashboardIcon />, path: '/owner', permission: 'Tenant.ManageAll' },
  // ✅ درخواست‌های فرم تماس سایت (سرنخ جدید با منبع «فرم سایت»)
  { id: 'website-requests', commercial: true, label: 'درخواست‌های سایت', icon: <MarkEmailUnreadIcon />, path: '/admin/sales/leads?source=Website&status=New', permission: 'SalesLeads.View' },
  pick('admin-tenants', { label: 'مشتریان (سازمان‌ها)', icon: <BusinessIcon /> }),
  pick('sales-group'),
  pick('partners-group'),
  pick('admin-users', { label: 'کارکنان پلتفرم', icon: <BadgeOutlinedIcon /> }),
  pick('admin-ai-providers'),
  pick('admin-routing'),
  { id: 'admin-sms-gateway', commercial: true, label: 'درگاه پیامک', icon: <SmsOutlinedIcon />, path: '/admin/sms', permission: 'Tenant.ManageAll' },
  pick('help'),
];

// =========================================================
// منوی پنل بازاریاب (کاربرانی که فقط PartnerPortal.Access دارند)
// =========================================================
export const partnerMenuItems = [
  { id: 'partner-dashboard', label: 'داشبورد من', icon: <DashboardIcon />, path: '/partner/dashboard', permission: 'PartnerPortal.Access' },
  { id: 'partner-profile', label: 'پروفایل من', icon: <BadgeIcon />, path: '/partner', permission: 'PartnerPortal.Access' },
  { id: 'partner-app-messages', label: 'پیام‌ها', icon: <ForumIcon />, path: '/partner/app/messages', permission: 'PartnerPortal.Access' },
  { id: 'partner-app', label: 'اپ بازاریاب (نصب روی گوشی)', icon: <InstallMobileIcon />, path: '/partner/app', permission: 'PartnerPortal.Access' },
  { id: 'help', label: 'راهنمای نرم‌افزار', icon: <HelpOutlineIcon />, path: '/help' },
];

// =========================================================
// Permission Filter
// =========================================================

export const filterMenuByPermission = (items, canAny) => {
  return items
    .map((item) => {
      // اگر خود آیتم permission دارد،
      // ابتدا permission آن را بررسی می‌کنیم.
      if (item.permission && !canAny([item.permission])) {
        return null;
      }

      // اگر children دارد، فرزندان را نیز فیلتر می‌کنیم.
      if (item.children) {
        const filteredChildren = filterMenuByPermission(item.children, canAny);

        // اگر هیچ فرزند مجازی باقی نماند،
        // خود آیتم parent هم نمایش داده نمی‌شود.
        if (filteredChildren.length === 0) {
          return null;
        }

        return {
          ...item,
          children: filteredChildren,
        };
      }

      return item;
    })
    .filter(Boolean);
};

export default menuItems;
