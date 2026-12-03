import React from 'react';
import { CheckCircle2, AlertCircle, Info } from 'lucide-react';
import { useAdminData } from '../../context/AdminDataContext';

export const ToastContainer: React.FC = () => {
    const { toast } = useAdminData();

    if (!toast) return null;

    const isSuccess = toast.type === 'success';
    const isError = toast.type === 'error';

    return (
        <div style={{
            position: 'fixed',
            bottom: '24px',
            right: '24px',
            zIndex: 2000,
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            backgroundColor: isSuccess ? '#064e3b' : isError ? '#7f1d1d' : '#1e293b',
            color: '#ffffff',
            padding: '12px 18px',
            borderRadius: '8px',
            boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.2), 0 4px 6px -2px rgba(0, 0, 0, 0.1)',
            fontSize: '13.5px',
            fontWeight: 500,
            maxWidth: '420px',
            animation: 'slideUp 0.25s ease'
        }}>
            {isSuccess && <CheckCircle2 size={18} style={{ color: '#34d399', flexShrink: 0 }} />}
            {isError && <AlertCircle size={18} style={{ color: '#f87171', flexShrink: 0 }} />}
            {!isSuccess && !isError && <Info size={18} style={{ color: '#60a5fa', flexShrink: 0 }} />}
            <span>{toast.message}</span>
        </div>
    );
};
