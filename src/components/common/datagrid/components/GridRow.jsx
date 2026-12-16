import React, { memo } from 'react';

import { TableRow, TableCell, Checkbox } from '@mui/material';

import GridCell from './GridCell';
import { highlightRowSx } from '../../review/highlightRowSx';

const GridRow = ({
  row,

  columns,

  rowKey = 'id',

  rowSelection = false,

  selected = false,

  onToggle,

  onClick,

  onDoubleClick,

  // نام رنگ پالت (warning/info/…) برای ردیف برجسته؛ null ⇒ عادی
  highlight = null,
}) => {
  return (
    <TableRow
      hover
      selected={selected}
      onClick={() => onClick?.(row)}
      onDoubleClick={() => onDoubleClick?.(row)}
      data-highlight={highlight || undefined}
      sx={highlightRowSx(highlight, { clickable: !!onClick })}
    >
      {rowSelection && (
        <TableCell
          padding="checkbox"
          sx={{
            width: 50,
            minWidth: 50,
            maxWidth: 50,
            boxSizing: 'border-box',
            fontSize: '1.2rem',
          }}
        >
          <Checkbox checked={selected} onChange={() => onToggle?.(row)} />
        </TableCell>
      )}

      {columns.map((column) => (
        <GridCell key={column.field} row={row} column={column} />
      ))}
    </TableRow>
  );
};

export default memo(GridRow);
