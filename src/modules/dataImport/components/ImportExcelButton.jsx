import { memo, useState } from 'react';

import UploadFileOutlinedIcon from '@mui/icons-material/UploadFileOutlined';

import { AppButton } from '@/components';
import { useAuth } from '@/hooks';

import { IMPORT_PERMISSION, IMPORT_TYPES } from '../constants/importTypes';
import ImportWizardDialog from './ImportWizardDialog';

// ✅ دکمه‌ی «ورود از اکسل»؛ فقط برای کاربرانی که Import.Execute و دسترسی ثبت همان ماژول را دارند
const ImportExcelButton = ({ entityType, onImported, variant = 'outlined', labelKey = 'ورود از اکسل' }) => {
  const { can } = useAuth();
  const [open, setOpen] = useState(false);

  const type = IMPORT_TYPES[entityType];
  if (!type || !can(IMPORT_PERMISSION) || !can(type.createPermission)) return null;

  return (
    <>
      <AppButton
        variant={variant}
        startIcon={<UploadFileOutlinedIcon />}
        onClick={() => setOpen(true)}
        labelKey={labelKey}
      />
      <ImportWizardDialog
        open={open}
        entityType={entityType}
        onClose={() => setOpen(false)}
        onImported={onImported}
      />
    </>
  );
};

export default memo(ImportExcelButton);
