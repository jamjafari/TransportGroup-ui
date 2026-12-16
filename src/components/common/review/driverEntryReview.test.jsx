import { renderToString } from 'react-dom/server';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import { describe, expect, it, vi } from 'vitest';

import GridRow from '../datagrid/components/GridRow';
import DriverEntryReviewBar from './DriverEntryReviewBar';
import useDriverEntryReview from './useDriverEntryReview';

vi.mock('@/services', () => ({ apiClient: { post: vi.fn() } }));
// بشکه‌ی @/components نقشه (leaflet) را هم بار می‌کند که بیرون از مرورگر اجرا نمی‌شود
vi.mock('@/components', () => ({ ActionMenu: () => null }));
vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal()),
  useTranslation: () => ({ t: (key, opts) => key.replace('{{count}}', opts?.count ?? '') }),
}));

const rows = [
  { id: 1, plate: 'A', needsReview: true },
  { id: 2, plate: 'B', needsReview: false },
  { id: 3, plate: 'C', needsReview: true },
];
const columns = [{ field: 'plate', headerName: 'plate' }];
const render = (node) => renderToString(<ThemeProvider theme={createTheme()}>{node}</ThemeProvider>);

describe('driver entry review', () => {
  it('counts the driver entries and marks them warning', () => {
    let seen;
    const Probe = () => {
      seen = useDriverEntryReview(rows, (id) => `/x/${id}`, async () => {});
      return null;
    };
    render(<Probe />);
    expect(seen.pendingCount).toBe(2);
    expect(seen.filtering).toBe(false);
    expect(seen.visibleRows).toHaveLength(3);
    expect(rows.map(seen.getRowHighlight)).toEqual(['warning', null, 'warning']);
  });

  it('highlights only the flagged row', () => {
    const table = (highlight) =>
      render(
        <table>
          <tbody>
            <GridRow row={rows[0]} columns={columns} highlight={highlight} />
          </tbody>
        </table>,
      );
    const flagged = table('warning');
    expect(flagged).toContain('data-highlight="warning"');
    expect(flagged).toContain('color-mix(in srgb');
    expect(table(null)).not.toContain('data-highlight');
  });

  it('shows the warning bar only while something is waiting', () => {
    expect(render(<DriverEntryReviewBar count={0} filtering={false} onToggle={() => {}} />)).toBe('');
    const html = render(<DriverEntryReviewBar count={2} filtering={false} onToggle={() => {}} />);
    expect(html).toContain('2 رکورد را راننده ثبت کرده است');
    expect(html).toContain('فقط موارد نیازمند تکمیل');
  });
});
