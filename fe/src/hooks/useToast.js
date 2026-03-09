import toast from 'react-hot-toast';

// Custom toast hook with predefined styles
export const useToast = () => {
  const showSuccess = (message, options = {}) => {
    toast.success(message, {
      duration: 3000,
      position: 'top-right',
      style: {
        background: '#10b981',
        color: '#fff',
        borderRadius: '8px',
        padding: '12px 20px',
        fontWeight: 500,
      },
      iconTheme: {
        primary: '#fff',
        secondary: '#10b981',
      },
      ...options,
    });
  };

  const showError = (message, options = {}) => {
    toast.error(message, {
      duration: 4000,
      position: 'top-right',
      style: {
        background: '#ef4444',
        color: '#fff',
        borderRadius: '8px',
        padding: '12px 20px',
        fontWeight: 500,
      },
      iconTheme: {
        primary: '#fff',
        secondary: '#ef4444',
      },
      ...options,
    });
  };

  const showInfo = (message, options = {}) => {
    toast(message, {
      duration: 3000,
      position: 'top-right',
      icon: 'ℹ️',
      style: {
        background: '#3b82f6',
        color: '#fff',
        borderRadius: '8px',
        padding: '12px 20px',
        fontWeight: 500,
      },
      ...options,
    });
  };

  const showWarning = (message, options = {}) => {
    toast(message, {
      duration: 3500,
      position: 'top-right',
      icon: '⚠️',
      style: {
        background: '#f59e0b',
        color: '#fff',
        borderRadius: '8px',
        padding: '12px 20px',
        fontWeight: 500,
      },
      ...options,
    });
  };

  const showLoading = (message) => {
    return toast.loading(message, {
      position: 'top-right',
      style: {
        background: '#0891b2',
        color: '#fff',
        borderRadius: '8px',
        padding: '12px 20px',
        fontWeight: 500,
      },
    });
  };

  const dismiss = (toastId) => {
    toast.dismiss(toastId);
  };

  const promise = (promiseFunction, messages) => {
    return toast.promise(
      promiseFunction,
      {
        loading: messages.loading || 'Loading...',
        success: messages.success || 'Success!',
        error: messages.error || 'Error occurred',
      },
      {
        position: 'top-right',
        style: {
          borderRadius: '8px',
          padding: '12px 20px',
          fontWeight: 500,
        },
      }
    );
  };

  return {
    success: showSuccess,
    error: showError,
    info: showInfo,
    warning: showWarning,
    loading: showLoading,
    dismiss,
    promise,
  };
};

export default useToast;
