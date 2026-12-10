import { Toaster } from 'react-hot-toast';

export default function Toast() {
  return (
    <Toaster
      position="bottom-right"
      toastOptions={{
        duration: 3200,
        style: {
          background: '#252B36',
          color: '#FFFFFF',
          fontSize: '13px',
          borderRadius: '6px',
          padding: '10px 14px',
        },
        success: {
          iconTheme: {
            primary: '#6879A8',
            secondary: '#FFFFFF',
          },
        },
      }}
    />
  );
}
