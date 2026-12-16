import { createContext, useContext } from 'react';

// ✅ نشست شبیه‌سازی بازدیدکننده (Provider در DemoSessionContext.jsx)
export const DemoSessionContext = createContext(null);

export const useDemoSession = () => {
  const context = useContext(DemoSessionContext);
  if (!context) throw new Error('useDemoSession must be used inside DemoSessionProvider');
  return context;
};
