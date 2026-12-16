import { memo } from 'react';
import { useTranslation } from 'react-i18next';

// ✅ ورود متن از بالا، پایین یا یکی از دو سو در ۱٫۴ ثانیه (با تأخیر پلکانی) وقتی بخش در دید است؛
// با خروج از دید برمی‌گردد تا ورود بعدی دوباره پخش شود. from: 'top' | 'bottom' | 'start' | 'end'
// (start/end منطقی: در فارسی start = راست). با prefers-reduced-motion بی‌حرکت دیده می‌شود (bands.css).
const physical = (from, dir) => {
  if (from === 'start') return dir === 'rtl' ? 'right' : 'left';
  if (from === 'end') return dir === 'rtl' ? 'left' : 'right';
  return from;
};

const FlyIn = ({ from = 'bottom', active, delay = 0, as: Tag = 'div', children, style, className = '' }) => {
  const { i18n } = useTranslation();
  return (
    <Tag
      className={`mk-fly mk-fly--${physical(from, i18n.dir())}${active ? ' is-in' : ''} ${className}`.trim()}
      style={{ '--delay': `${active ? delay : 0}s`, ...style }}
    >
      {children}
    </Tag>
  );
};

export default memo(FlyIn);
