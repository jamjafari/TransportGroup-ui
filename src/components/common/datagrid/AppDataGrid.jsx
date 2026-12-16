import React, { memo, useMemo } from 'react';

import { Box, Paper, useTheme } from '@mui/material';

import useTranslatedField from '@/components/common/forms/useTranslatedField';

import DataGridToolbar from './components/toolbar/DataGridToolbar';

import GridHeader from './components/GridHeader';
import GridBody from './components/GridBody';
import GridLoading from './components/GridLoading';
import GridEmpty from './components/GridEmpty';

import { AppPagination } from '@/components/common/navigation';

import useDataGrid from './hooks/useDataGrid';
import { useTenantContext } from '@/context/tenant'; // ✅ اضافه شد
import useLocale from '@/context/locale/useLocale';

import { exportToExcel, exportToPdf } from './export';
import { normalizeColumns } from './utils/columnManager';
import headerMinWidth, { SORT_ICON_SPACE } from './utils/headerMinWidth';
import useColumnResize from './hooks/useColumnResize';
import { getTenantDisplayName } from '@/utils/tenantName';
import {
  AppDataGridPropTypes,
  AppDataGridDefaultProps,
} from './AppDataGrid.types';

const AppDataGrid = ({
  rows = [],
  columns = [],
  rowKey = 'id',
  loading,
  toolbar,
  pagination,
  rowSelection,
  sortable,
  stickyHeader,
  // ✅ تعداد خطی که عنوان ستون پیش از خلاصه‌شدن به حروف اول می‌تواند بشکند (۱ = فقط یک خط)؛
  // پیش‌فرض ۳ تا عنوان‌ها در همه‌ی جدول‌ها کامل دیده شوند (React 19 به defaultProps اعتنا نمی‌کند، پس همین‌جا)
  headerLines = 3,
  // ✅ اندازه‌ی قلم عنوان ستون‌ها (px)؛ ۱۷ با حاشیه‌ی کم (قبلاً tableHeader تم = ۲۱px که در جدول‌های پرستون
  // عنوان‌ها را به حروف اول خلاصه می‌کرد)؛ null ⇒ همان tableHeader تم
  headerFontSize = 17,
  initialSortField,
  initialSortDirection,
  initialPage,
  initialPageSize,
  emptyTitle,
  emptyDescription,
  emptyIcon,
  emptyAction,
  onRowClick,
  onRowDoubleClick,
  // ✅ رنگ برجسته‌ی یک ردیف (مثلاً 'warning' برای ثبت راننده که اپراتور هنوز «تکمیل شد» نزده)؛ null ⇒ عادی
  getRowHighlight,
}) => {
  const grid = useDataGrid({
    rows,
    columns,
    rowKey,
    initialSortField,
    initialSortDirection,
    initialPage,
    initialPageSize,
  });

  const { tenant } = useTenantContext(); // ✅ اضافه شد

  const { dir, isRtl } = useLocale();

  const handleExportExcel = () => {
    exportToExcel({
      rows: grid.visibleRows,
      columns,
    });
  };

  const handleExportPdf = async () => {
    // ✅ async شد
    await exportToPdf({
      rows: grid.visibleRows,
      columns,
      tenant: tenant
        ? { name: getTenantDisplayName(tenant), logoUrl: tenant.logoUrl }
        : undefined, // ✅ اطلاعات تننت پاس داده شد
    });
  };

  const normalizedColumns = useMemo(() => normalizeColumns(columns), [columns]);

  // ✅ هر ستون دست‌کم به پهنای عنوان کاملش (حداکثر headerLines خط)؛ ستون با width ثابت در صورت نیاز پهن‌تر می‌شود و
  // ستون‌های بی‌width (در table-layout: fixed سهم برابر می‌گیرند) هر کدام دست‌کم به اندازه‌ی پرنیازترینشان.
  // اگر جمع از عرض صفحه بیشتر شد، فقط خود جدول افقی اسکرول می‌شود.
  const theme = useTheme();
  const { tr } = useTranslatedField();
  const layout = useMemo(() => {
    const headerType = theme.typography.tableHeader ?? {};
    const fontFamily = headerType.fontFamily ?? theme.typography.fontFamily;
    const fontSize = headerFontSize ?? headerType.fontSize ?? 21;
    const padding = headerFontSize ? 16 : 24;
    const needs = columns.map((column) =>
      headerMinWidth(tr(column.headerName), {
        fontSize,
        fontFamily,
        maxLines: headerLines,
        chrome:
          padding +
          SORT_ICON_SPACE +
          (column.filterable ? 22 : 0) +
          (column.menu === true ? 34 : 0),
      }),
    );
    const layoutColumns = columns.map((column, index) => {
      if (!column.width || column.width >= needs[index]) return column;
      const width = needs[index];
      return {
        ...column,
        width,
        maxWidth: column.maxWidth
          ? Math.max(column.maxWidth, width)
          : column.maxWidth,
      };
    });
    const fixed = layoutColumns.reduce(
      (sum, column) => sum + (column.width ?? 0),
      rowSelection ? 50 : 0,
    );
    const flexNeeds = columns
      .map((column, index) =>
        column.width ? null : Math.max(needs[index], column.minWidth ?? 0),
      )
      .filter((need) => need !== null);
    const flexMin = flexNeeds.length
      ? flexNeeds.length * Math.max(...flexNeeds)
      : 0;
    return { columns: layoutColumns, minWidth: fixed + flexMin };
  }, [columns, tr, theme, headerFontSize, headerLines, rowSelection]);

  return (
    <Paper
      elevation={0}
      sx={{
        overflow: 'hidden',
        borderRadius: 2,
      }}
    >
      {toolbar && (
        <DataGridToolbar
          search={grid.search}
          onSearch={grid.setSearch}
          clearSearch={grid.clearSearch}
          filters={grid.filters}
          columns={columns}
          onFilterChange={grid.setFilter}
          selectedCount={grid.selectedCount}
          clearSelection={grid.clearSelection}
          onExport={handleExportExcel}
          onExportPdf={handleExportPdf}
          views={[]}
        />
      )}

      {/* style درون‌خطی از Emotion عبور نمی‌کند، پس cssjanus آن را برنمی‌گرداند
          و این مقدار واقعاً اعمال می‌شود — یعنی باید به زبان گره بخورد. */}
      <Box sx={{ overflowX: 'auto' }}>
        <table
          style={{
            width: '100%',
            minWidth: layout.minWidth,
            tableLayout: 'fixed',
            borderCollapse: 'collapse',
            direction: dir,
          }}
          data-sticky-header={stickyHeader ? 'true' : undefined}
        >
          <GridHeader
            columns={layout.columns}
            rowSelection={rowSelection}
            sortable={sortable}
            stickyHeader={stickyHeader}
            headerLines={headerLines}
            headerFontSize={headerFontSize}
            sortField={grid.sortField}
            sortDirection={grid.sortDirection}
            onSort={grid.handleSort}
            allSelected={grid.allSelected}
            indeterminate={grid.indeterminate}
            onSelectAll={grid.toggleAll}
          />

          {loading ? (
            <GridLoading columns={columns.length + (rowSelection ? 1 : 0)} />
          ) : grid.visibleRows.length === 0 ? (
            <GridEmpty
              colSpan={columns.length + (rowSelection ? 1 : 0)}
              title={emptyTitle}
              description={emptyDescription}
              icon={emptyIcon}
              action={emptyAction}
            />
          ) : (
            <GridBody
              rows={grid.visibleRows}
              columns={columns}
              rowKey={rowKey}
              rowSelection={rowSelection}
              selectedRows={grid.selectedRows}
              isSelected={grid.isSelected}
              onToggleRow={grid.toggleRow}
              onRowClick={onRowClick}
              onRowDoubleClick={onRowDoubleClick}
              getRowHighlight={getRowHighlight}
            />
          )}
        </table>
      </Box>

      {pagination && (
        <AppPagination
          page={grid.page}
          pageSize={grid.pageSize}
          total={grid.filteredRows.length}
          onPageChange={grid.setPage}
          onPageSizeChange={grid.setPageSize}
        />
      )}
    </Paper>
  );
};

AppDataGrid.propTypes = AppDataGridPropTypes;
AppDataGrid.defaultProps = AppDataGridDefaultProps;

export default memo(AppDataGrid);
