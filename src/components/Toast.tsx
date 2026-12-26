import React from 'react';
import { Check } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const Toast: React.FC = () => {
  const { toastMessage } = useStore();
  if (!toastMessage) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-full bg-[#242424] text-white text-[13px] font-medium shadow-lg flex items-center gap-2 whitespace-nowrap"
    >
      <Check className="w-4 h-4 text-[#C5263E]" strokeWidth={2.5} />
      <span>{toastMessage}</span>
    </div>
  );
};
