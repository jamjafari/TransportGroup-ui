// ✅ سندی که دستیار خوانده و قرار است پس از ساخت رکورد جدید (در فرم «افزودن …») به آن پیوست شود.
// فقط در حافظه‌ی صفحه نگه داشته می‌شود: با رفرش صفحه از بین می‌رود و فرم خالی باز می‌شود.
//
// { section: 'vehicles' | 'drivers', prefill, file, category, issueDate, expiryDate,
//   analysisId, documentType, feedbackFields }

import * as attachmentApi from '@/api/attachmentApi';
import { getExpenseTypes } from '@/modules/expensetypes/api/expenseTypeApi';

import * as assistantApi from './api/documentAssistantApi';

let pending = null;

export const setPendingDocument = (value) => {
  pending = value;
};

export const peekPendingDocument = (section) => (pending?.section === section ? pending : null);

export const clearPendingDocument = () => {
  pending = null;
};

// پس از ذخیره‌ی رکورد تازه: سند را به آن پیوست می‌کند (در «مدارک …» همان رکورد دیده می‌شود)
// و مقادیر را برای یادگیری به دستیار می‌فرستد. خطای پیوست به صدازننده می‌رسد.
export const attachPendingDocument = async (doc, ownerType, ownerId) => {
  await attachmentApi.uploadAttachment({
    ownerType,
    ownerId,
    category: doc.category,
    issueDate: doc.issueDate,
    expiryDate: doc.expiryDate,
    file: doc.file,
  });
  if (doc.analysisId) {
    // نرسیدن بازخورد مشکلی ایجاد نمی‌کند
    await assistantApi.sendFeedback({
      analysisId: doc.analysisId,
      documentType: doc.documentType,
      fields: doc.feedbackFields,
    });
  }
};

// ✅ کد نوع هزینه در برنامه (ExpenseType.Code): 12 تعمیر، 13 بیمه، 15 لاستیک، 16 سایر (معاینه فنی).
// سوخت‌گیری هزینه‌ی جداگانه ندارد و این زنجیره را طی نمی‌کند.
export const EXPENSE_TYPE_CODE = { repair: '12', insurance: '13', tire: '15', other: '16' };

// پس از ذخیره‌ی رکورد (سرویس، بیمه‌نامه، لاستیک) از روی سند: فرم «افزودن هزینه» با مقادیر همان سند
// آماده می‌شود و سند به هزینه هم پیوست می‌شود. from: رکوردی که هزینه مال آن است { label, path }
export const continueToExpense = async (doc, { vehicleId, vendorId, amount, expenseDate, invoiceNumber, typeCode }, from) => {
  const types = await getExpenseTypes();
  const list = types?.success && Array.isArray(types.data) ? types.data : [];
  const type = list.find((t) => String(t.code) === typeCode);
  setPendingDocument({
    section: 'expenses',
    prefill: {
      vehicleId: vehicleId ?? null,
      vendorId: vendorId ?? null,
      expenseTypeId: type?.id ?? null,
      amount: amount ? String(amount) : null,
      invoiceNumber: invoiceNumber ?? '',
      expenseDate: expenseDate ?? null,
    },
    file: doc.file,
    category: 0,
    issueDate: expenseDate ?? null,
    expiryDate: null,
    from,
  });
};
