import React, { memo } from 'react';

import {
  TableHead,
  TableRow,
  TableCell,
  Checkbox,
  TableSortLabel,
  IconButton,
  Box,
} from '@mui/material';

import MoreVertIcon from '@mui/icons-material/MoreVert';
import FilterAltOutlinedIcon from '@mui/icons-material/FilterAltOutlined';

import useTranslatedField from '@/components/common/forms/useTranslatedField';

import GridHeaderLabel from './GridHeaderLabel';

const GridHeader = ({
  columns,

  rowSelection = false,

  allSelected = false,

  indeterminate = false,

  sortable = true,

  stickyHeader = false,

  headerLines = 1,

  headerFontSize,

  sortField,

  sortDirection,

  onSort,

  onSelectAll,

  onColumnMenu,
}) => {
  // ✅ عنوان ستون‌ها (headerName) در تعریف ستون‌ها متن فارسی خام است؛ همین‌جا یک‌بار ترجمه می‌شود
  const { tr } = useTranslatedField();

  return (
    <TableHead>
      <TableRow>
        {rowSelection && (
          <TableCell
            padding="checkbox"
            sx={{
              width: 50,
              minWidth: 50,
              maxWidth: 50,
              boxSizing: 'border-box',
              fontSize: '1rem',
              fontWeight: 700,
              position: stickyHeader ? 'sticky' : 'static',
              top: 0,
              left: 0,
              zIndex: 10,
              bgcolor: 'surface.gridHeader',
            }}
          >
            <Checkbox
              checked={allSelected}
              indeterminate={indeterminate}
              onChange={onSelectAll}
            />
          </TableCell>
        )}

        {columns.map((column) => {
          const width = column.width ?? 150;

          const active = sortField === column.field;

          return (
            <TableCell
              key={column.field}
              align={column.align || 'center'}
              sx={{
                width: column.width,

                minWidth: column.minWidth,

                maxWidth: column.maxWidth,

                boxSizing: 'border-box',

                overflow: 'hidden',

                whiteSpace: 'normal',
                wordBreak: 'normal',
                overflowWrap: 'break-word',

                px: 1.5,
                // ✅ مقیاس مشترک theme/typography.js (اندازه‌ی قبلی 1.3rem ≈ 21px حفظ شده)
                typography: 'tableHeader',
                // عنوان فشرده (داشبورد): قلم کوچک‌تر و حاشیه‌ی افقی کمتر
                ...(headerFontSize ? { fontSize: headerFontSize, lineHeight: 1.35, px: 1 } : null),

                position: stickyHeader ? 'sticky' : 'static',

                top: 0,

                zIndex: 9,

                bgcolor: 'surface.gridHeader',
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  width: '100%',
                }}
              >
                <Box
                  data-header-slot
                  sx={{
                    flex: 1,
                    minWidth: 0,
                    display: 'flex',
                    justifyContent: 'center',
                  }}
                >
                  <TableSortLabel
                    active={active}
                    direction={active ? sortDirection : 'asc'}
                    onClick={() => onSort?.(column.field)}
                    sx={{ minWidth: 0, maxWidth: '100%' }}
                  >
                    {/* ✅ عنوان بلند ⇐ حروف اول در یک خط + عنوان کامل در tooltip */}
                    <GridHeaderLabel text={tr(column.headerName)} maxLines={headerLines} />
                  </TableSortLabel>
                </Box>

                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                  }}
                >
                  {column.filterable && (
                    <FilterAltOutlinedIcon fontSize="small" />
                  )}

                  {/* ✅ دکمه‌ی ⋮ هنوز کاری انجام نمی‌دهد (onColumnMenu وصل نیست) و ~۳۰px از عنوان هر ستون
                      را می‌گرفت؛ فقط وقتی ستون صریحاً menu: true بخواهد نمایش داده می‌شود */}
                  {column.menu === true && (
                    <IconButton size="small">
                      <MoreVertIcon fontSize="small" />
                    </IconButton>
                  )}
                </Box>
              </Box>
            </TableCell>
            // <TableCell

            // >
            //   <Box
            //     sx={{
            //       display: 'flex',
            //       flexDirection: 'row-reverse',
            //       justifyContent: 'center',
            //       alignItems: 'center',
            //       direction: 'ltr',
            //       gap: 0.5,
            //       width: '100%',
            //     }}
            //   >
            //     {sortable && column.sortable !== false ? (
            //       <TableSortLabel
            //         active={active}
            //         direction={active ? sortDirection : 'asc'}
            //         onClick={() => onSort(column.field)}
            //       >
            //         {column.headerName}
            //       </TableSortLabel>
            //     ) : (
            //       column.headerName
            //     )}

            //     {column.menu !== false && (
            //       <IconButton
            //         size="small"
            //         onClick={(event) => onColumnMenu?.(event, column)}
            //       >
            //         <MoreVertIcon fontSize="small" />
            //       </IconButton>
            //     )}
            //   </Box>
            // </TableCell>
          );
        })}
      </TableRow>
    </TableHead>
  );
};

export default memo(GridHeader);
