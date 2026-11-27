import React from 'react';
import { useApp } from '../../context/AppContext';

export const ToastNotification: React.FC = () => {
  const { toast } = useApp();

  return (
    <div
      role="status"
      aria-live="polite"
      className={`glass-toast ${toast.visible ? 'show' : ''}`}
    >
      {toast.message}
    </div>
  );
};
