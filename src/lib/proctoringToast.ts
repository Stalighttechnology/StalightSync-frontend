import { toast } from 'sonner';

export const PROCTORING_TOAST_ID = 'proctoring-toast';

type ToastLevel = 'warning' | 'error' | 'info' | 'success';

export const showProctoringToast = (
  level: ToastLevel,
  title: string,
  description?: string
) => {
  toast.dismiss(PROCTORING_TOAST_ID);

  const options = {
    id: PROCTORING_TOAST_ID,
    position: 'bottom-left' as const,
    description,
    duration: 1800,
  };

  switch (level) {
    case 'error':
      return toast.error(title, options);
    case 'info':
      return toast.message(title, options as any);
    case 'success':
      return toast.success(title, options);
    case 'warning':
    default:
      return toast.warning(title, options);
  }
};