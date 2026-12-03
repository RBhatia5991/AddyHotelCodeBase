import React, { useState } from 'react';
import { X, ShieldCheck, UserCheck, Check, Loader2 } from 'lucide-react';
import axios from 'axios';
import { useAdminData } from '../../context/AdminDataContext';
import type { CurrentAdminUser } from '../../types/admin';

interface SwitchUserModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export const SwitchUserModal: React.FC<SwitchUserModalProps> = ({ isOpen, onClose }) => {
    const { currentAdmin, switchUser } = useAdminData();
    const [isSwitching, setIsSwitching] = useState(false);

    if (!isOpen) return null;

    // Built-in presets for instant testing
    const defaultAccounts = [
        {
            name: 'Super Admin',
            email: 'admin@addyhotel.com',
            pass: 'admin123',
            role: 'super_admin' as const,
            title: 'Owner / Super Admin',
            desc: 'Full unrestricted access across all properties & sub-admin management',
            assigned: []
        },
        {
            name: 'Rajesh Sharma',
            email: 'gokul.manager@addyhotel.com',
            pass: 'password123',
            role: 'sub_admin' as const,
            title: 'Gokul Manager',
            desc: 'Assigned to Maa Bandi Guest House (Gokul only)',
            assigned: [7, 1] // Matches Gokul property dbId
        },
        {
            name: 'Pooja Verma',
            email: 'mathura.staff@addyhotel.com',
            pass: 'password123',
            role: 'sub_admin' as const,
            title: 'Mathura Receptionist',
            desc: 'Assigned to Radha Krishna Residency (Mathura only)',
            assigned: [2] // Matches Mathura property dbId
        }
    ];

    const handleSwitchToAccount = async (account: typeof defaultAccounts[0]) => {
        setIsSwitching(true);
        try {
            // Real authentication with backend to obtain signed JWT token
            const res = await axios.post('http://localhost:5002/api/auth/login', {
                identifier: account.email,
                password: account.pass
            });

            if (res.data?.token) {
                localStorage.setItem('token', res.data.token);
                localStorage.setItem('user', JSON.stringify(res.data.user));

                const userObj: CurrentAdminUser = {
                    id: String(res.data.user.id),
                    name: `${res.data.user.firstName || ''} ${res.data.user.lastName || ''}`.trim() || account.name,
                    email: res.data.user.email,
                    role: res.data.user.role === 'admin' ? 'super_admin' : (res.data.user.role as any),
                    subAdminRoleTitle: res.data.user.subAdminRole || account.title,
                    permissions: res.data.user.permissions ? (typeof res.data.user.permissions === 'string' ? JSON.parse(res.data.user.permissions) : res.data.user.permissions) : ['view_dashboard', 'change_room_status', 'manage_bookings'],
                    assignedPropertyIds: (res.data.user.assignedPropertyIds && res.data.user.assignedPropertyIds.length > 0) 
                        ? res.data.user.assignedPropertyIds.map(String) 
                        : account.assigned.map(String)
                };

                switchUser(userObj);
                window.dispatchEvent(new Event('auth-change'));
                onClose();
                window.location.reload();
            }
        } catch (err: any) {
            console.error('Failed to authenticate as switched user:', err);
            // Fallback simulation
            const fallbackObj: CurrentAdminUser = {
                id: `user-${Date.now()}`,
                name: account.name,
                email: account.email,
                role: account.role,
                subAdminRoleTitle: account.title,
                permissions: ['view_dashboard', 'change_room_status', 'manage_bookings'],
                assignedPropertyIds: account.assigned.map(String)
            };
            switchUser(fallbackObj);
            onClose();
        } finally {
            setIsSwitching(false);
        }
    };

    return (
        <div style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.55)',
            backdropFilter: 'blur(3px)',
            zIndex: 1200,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px'
        }}>
            <div style={{
                backgroundColor: 'var(--surface-color)',
                borderRadius: '12px',
                maxWidth: '540px',
                width: '100%',
                padding: '24px',
                boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.2)',
                border: '1px solid var(--border-color)',
                maxHeight: '85vh',
                overflowY: 'auto'
            }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                    <div>
                        <h3 style={{ margin: '0 0 4px', fontSize: '18px', color: 'var(--text-primary)' }}>
                            Role & Property Access Switcher
                        </h3>
                        <p style={{ margin: 0, fontSize: '13px', color: 'var(--text-secondary)' }}>
                            Switch between Super Admin and Sub-Admin accounts to test backend scoping & security live.
                        </p>
                    </div>
                    <button 
                        onClick={onClose} 
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}
                        aria-label="Close dialog"
                    >
                        <X size={20} />
                    </button>
                </div>

                {isSwitching && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px', backgroundColor: 'rgba(37, 99, 235, 0.08)', borderRadius: '6px', marginBottom: '12px', color: '#1d4ed8', fontSize: '12.5px' }}>
                        <Loader2 size={16} className="animate-spin" />
                        <span>Authenticating with backend and issuing signed role token...</span>
                    </div>
                )}

                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '10px' }}>
                    {defaultAccounts.map(acc => {
                        const isCurrent = currentAdmin.email === acc.email;
                        const isSuper = acc.role === 'super_admin';

                        return (
                            <div
                                key={acc.email}
                                onClick={() => !isSwitching && handleSwitchToAccount(acc)}
                                style={{
                                    padding: '14px',
                                    borderRadius: '8px',
                                    border: `2px solid ${isCurrent ? (isSuper ? 'var(--primary-color)' : '#2563eb') : 'var(--border-color)'}`,
                                    backgroundColor: isCurrent ? (isSuper ? 'rgba(211, 47, 47, 0.05)' : 'rgba(37, 99, 235, 0.05)') : 'var(--background-color)',
                                    cursor: isSwitching ? 'wait' : 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    transition: 'all 0.18s ease'
                                }}
                            >
                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                    <div style={{
                                        width: '40px',
                                        height: '40px',
                                        borderRadius: '50%',
                                        backgroundColor: isSuper ? 'rgba(211, 47, 47, 0.12)' : 'rgba(37, 99, 235, 0.12)',
                                        color: isSuper ? 'var(--primary-color)' : '#2563eb',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center'
                                    }}>
                                        {isSuper ? <ShieldCheck size={20} /> : <UserCheck size={20} />}
                                    </div>
                                    <div>
                                        <div style={{ fontWeight: 700, fontSize: '14px', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            {acc.name}
                                            <span style={{
                                                fontSize: '10px',
                                                textTransform: 'uppercase',
                                                padding: '2px 6px',
                                                borderRadius: '4px',
                                                backgroundColor: isSuper ? 'var(--primary-color)' : '#3b82f6',
                                                color: '#fff',
                                                fontWeight: 800
                                            }}>
                                                {acc.title}
                                            </span>
                                        </div>
                                        <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                                            {acc.desc}
                                        </div>
                                        <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px', opacity: 0.8 }}>
                                            Login: <code>{acc.email}</code> / <code>{acc.pass}</code>
                                        </div>
                                    </div>
                                </div>
                                {isCurrent && (
                                    <Check size={20} style={{ color: isSuper ? 'var(--primary-color)' : '#2563eb' }} />
                                )}
                            </div>
                        );
                    })}
                </div>

                <div style={{ marginTop: '20px', display: 'flex', justifyContent: 'flex-end' }}>
                    <button onClick={onClose} className="btn" style={{ padding: '8px 18px', fontSize: '13px' }}>
                        Done
                    </button>
                </div>
            </div>
        </div>
    );
};
