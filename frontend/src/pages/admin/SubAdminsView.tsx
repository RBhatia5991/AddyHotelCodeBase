import React, { useState } from 'react';
import { 
    ShieldAlert, Eye, EyeOff, 
    Trash2, Edit, KeyRound, CheckCircle, XCircle, ShieldCheck
} from 'lucide-react';
import { useAdminData } from '../../context/AdminDataContext';
import { StatusBadge } from '../../components/admin/StatusBadge';
import { ConfirmModal } from '../../components/admin/ConfirmModal';
import type { SubAdmin, SubAdminRole, AdminPermission } from '../../types/admin';

const PERMISSION_OPTIONS: { id: AdminPermission; label: string; desc: string }[] = [
    { id: 'view_dashboard', label: 'View Dashboard', desc: 'Can inspect dashboard analytics, donut charts, and booking list' },
    { id: 'edit_properties', label: 'Add & Edit Properties', desc: 'Can create new guest houses, edit hotel details, and manage rooms' },
    { id: 'change_room_status', label: 'Change Room Status', desc: 'Can update room statuses, perform bulk room actions, and log housekeeping' },
    { id: 'manage_bookings', label: 'Manage Bookings', desc: 'Can modify booking lifecycle, process check-ins, and update payment status' }
];

const ROLE_OPTIONS: SubAdminRole[] = ['Manager', 'Receptionist', 'Housekeeping', 'Property Admin'];

export const SubAdminsView: React.FC = () => {
    const { properties, subAdmins, currentAdmin, addSubAdmin, updateSubAdmin, toggleSubAdminStatus, deleteSubAdmin, resetSubAdminPassword } = useAdminData();

    // Form state
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [role, setRole] = useState<SubAdminRole>('Manager');
    const [assignedPropertyIds, setAssignedPropertyIds] = useState<string[]>(properties.map(p => p.id));
    const [permissions, setPermissions] = useState<AdminPermission[]>([
        'view_dashboard', 'change_room_status'
    ]);

    // Editing sub-admin state
    const [editingSubAdmin, setEditingSubAdmin] = useState<SubAdmin | null>(null);

    // Reset password modal
    const [resetPassSubAdmin, setResetPassSubAdmin] = useState<SubAdmin | null>(null);
    const [newResetPassword, setNewResetPassword] = useState('');

    // Delete confirm modal
    const [subAdminToDelete, setSubAdminToDelete] = useState<SubAdmin | null>(null);

    // Errors
    const [errors, setErrors] = useState<Record<string, string>>({});

    // ROLE RESTRICTION: Only Super Admin can view/manage Sub-Admins!
    if (currentAdmin.role !== 'super_admin') {
        return (
            <div style={{ maxWidth: '600px', margin: '40px auto', textAlign: 'center' }}>
                <div className="card" style={{ padding: '36px', borderRadius: '12px' }}>
                    <div style={{
                        width: '56px',
                        height: '56px',
                        borderRadius: '50%',
                        backgroundColor: '#fee2e2',
                        color: '#dc2626',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        margin: '0 auto 16px'
                    }}>
                        <ShieldAlert size={28} />
                    </div>
                    <h2 style={{ color: '#dc2626', margin: '0 0 10px', fontSize: '1.4rem' }}>
                        Restricted to Super Administrators
                    </h2>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: 1.5, marginBottom: '20px' }}>
                        You are currently viewing as <strong>{currentAdmin.name} ({currentAdmin.subAdminRoleTitle || 'Sub-Admin'})</strong>.
                        Only the primary Super Administrator has permissions to create, assign, or delete sub-admin staff.
                    </p>
                    <p style={{ fontSize: '12.5px', color: 'var(--text-secondary)' }}>
                        Use the <strong>"Switch Admin Role"</strong> button in the top bar to return to Super Admin view.
                    </p>
                </div>
            </div>
        );
    }

    const handleToggleProperty = (propId: string) => {
        setAssignedPropertyIds(prev => 
            prev.includes(propId) ? prev.filter(id => id !== propId) : [...prev, propId]
        );
    };

    const handleTogglePermission = (permId: AdminPermission) => {
        setPermissions(prev => 
            prev.includes(permId) ? prev.filter(p => p !== permId) : [...prev, permId]
        );
    };

    const handleResetForm = () => {
        setFullName('');
        setEmail('');
        setPhone('');
        setPassword('');
        setRole('Manager');
        setAssignedPropertyIds(properties.map(p => p.id));
        setPermissions(['view_dashboard', 'change_room_status']);
        setEditingSubAdmin(null);
        setErrors({});
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const errs: Record<string, string> = {};

        if (!fullName.trim()) errs.fullName = 'Full name is required.';
        if (!email.trim() || !email.includes('@')) errs.email = 'Valid email is required.';
        if (!phone.trim()) errs.phone = 'Phone number is required.';
        if (!editingSubAdmin && (!password.trim() || password.length < 6)) {
            errs.password = 'Password must be at least 6 characters.';
        }
        if (assignedPropertyIds.length === 0) {
            errs.properties = 'Please assign at least one property.';
        }
        if (permissions.length === 0) {
            errs.permissions = 'Please select at least one permission.';
        }

        setErrors(errs);
        if (Object.keys(errs).length > 0) return;

        if (editingSubAdmin) {
            updateSubAdmin({
                ...editingSubAdmin,
                fullName: fullName.trim(),
                email: email.trim().toLowerCase(),
                phone: phone.trim(),
                role,
                assignedPropertyIds,
                permissions
            });
        } else {
            addSubAdmin({
                fullName: fullName.trim(),
                email: email.trim().toLowerCase(),
                phone: phone.trim(),
                password: password.trim(),
                role,
                assignedPropertyIds,
                permissions
            });
        }

        handleResetForm();
    };

    const handleStartEdit = (sub: SubAdmin) => {
        setEditingSubAdmin(sub);
        setFullName(sub.fullName);
        setEmail(sub.email);
        setPhone(sub.phone);
        setRole(sub.role as SubAdminRole);
        setAssignedPropertyIds(sub.assignedPropertyIds);
        setPermissions(sub.permissions);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleConfirmResetPassword = (e: React.FormEvent) => {
        e.preventDefault();
        if (!resetPassSubAdmin || !newResetPassword.trim()) return;
        resetSubAdminPassword(resetPassSubAdmin.id, newResetPassword.trim());
        setResetPassSubAdmin(null);
        setNewResetPassword('');
    };

    return (
        <div>
            {/* Header */}
            <div style={{ marginBottom: '24px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                    <ShieldCheck size={20} style={{ color: 'var(--primary-color)' }} />
                    <span style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', color: 'var(--primary-color)' }}>
                        Super Admin Access Only
                    </span>
                </div>
                <h1 style={{ fontSize: '24px', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>
                    Add & Manage Sub-Admins
                </h1>
                <p style={{ margin: '4px 0 0', color: 'var(--text-secondary)', fontSize: '13.5px' }}>
                    Create sub-admin credentials, set assigned properties, and configure granular permissions.
                </p>
            </div>

            {/* Sub-Admin Form */}
            <div className="card" style={{ padding: '28px', marginBottom: '36px' }}>
                <form onSubmit={handleSubmit}>
                    <h3 style={{ fontSize: '16px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '16px', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px' }}>
                        {editingSubAdmin ? `Edit Sub-Admin: ${editingSubAdmin.fullName}` : 'Create New Sub-Admin Account'}
                    </h3>

                    {/* Basic details */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '20px' }}>
                        <div>
                            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>
                                Full Name *
                            </label>
                            <input
                                type="text"
                                placeholder="e.g. Ramesh Sharma"
                                value={fullName}
                                onChange={(e) => setFullName(e.target.value)}
                                style={{ width: '100%', padding: '9px 12px', borderRadius: '6px', border: `1px solid ${errors.fullName ? '#ef4444' : 'var(--border-color)'}`, fontSize: '13.5px' }}
                            />
                            {errors.fullName && <span style={{ color: '#ef4444', fontSize: '12px' }}>{errors.fullName}</span>}
                        </div>

                        <div>
                            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>
                                Email Address *
                            </label>
                            <input
                                type="email"
                                placeholder="ramesh@addyhotel.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                style={{ width: '100%', padding: '9px 12px', borderRadius: '6px', border: `1px solid ${errors.email ? '#ef4444' : 'var(--border-color)'}`, fontSize: '13.5px' }}
                            />
                            {errors.email && <span style={{ color: '#ef4444', fontSize: '12px' }}>{errors.email}</span>}
                        </div>

                        <div>
                            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>
                                Phone Number *
                            </label>
                            <input
                                type="tel"
                                placeholder="+91 98765 11001"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                style={{ width: '100%', padding: '9px 12px', borderRadius: '6px', border: `1px solid ${errors.phone ? '#ef4444' : 'var(--border-color)'}`, fontSize: '13.5px' }}
                            />
                            {errors.phone && <span style={{ color: '#ef4444', fontSize: '12px' }}>{errors.phone}</span>}
                        </div>

                        {/* Password with Show/Hide toggle */}
                        {!editingSubAdmin && (
                            <div>
                                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>
                                    Password *
                                </label>
                                <div style={{ position: 'relative' }}>
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        placeholder="Min 6 characters"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        style={{ width: '100%', padding: '9px 38px 9px 12px', borderRadius: '6px', border: `1px solid ${errors.password ? '#ef4444' : 'var(--border-color)'}`, fontSize: '13.5px' }}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(p => !p)}
                                        style={{ position: 'absolute', right: '10px', top: '9px', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}
                                    >
                                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                    </button>
                                </div>
                                {errors.password && <span style={{ color: '#ef4444', fontSize: '12px' }}>{errors.password}</span>}
                            </div>
                        )}

                        <div>
                            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>
                                Role Designation *
                            </label>
                            <select
                                value={role}
                                onChange={(e) => setRole(e.target.value as SubAdminRole)}
                                style={{ width: '100%', padding: '9px 12px', borderRadius: '6px', border: '1px solid var(--border-color)', fontSize: '13.5px' }}
                            >
                                {ROLE_OPTIONS.map(r => (
                                    <option key={r} value={r}>{r}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Assigned Properties Multi-Select */}
                    <div style={{ marginBottom: '22px' }}>
                        <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '8px' }}>
                            Assigned Properties * (Multi-Select)
                        </label>
                        {errors.properties && <div style={{ color: '#ef4444', fontSize: '12px', marginBottom: '6px' }}>{errors.properties}</div>}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '8px' }}>
                            {properties.map(prop => {
                                const checked = assignedPropertyIds.includes(prop.id);
                                return (
                                    <label
                                        key={prop.id}
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '8px',
                                            padding: '8px 12px',
                                            borderRadius: '6px',
                                            border: `1px solid ${checked ? '#2563eb' : 'var(--border-color)'}`,
                                            backgroundColor: checked ? 'rgba(37, 99, 235, 0.05)' : 'var(--background-color)',
                                            fontSize: '13px',
                                            cursor: 'pointer'
                                        }}
                                    >
                                        <input
                                            type="checkbox"
                                            checked={checked}
                                            onChange={() => handleToggleProperty(prop.id)}
                                        />
                                        <div>
                                            <strong style={{ fontSize: '13px' }}>{prop.name}</strong>
                                            <span style={{ fontSize: '11px', color: 'var(--text-secondary)', display: 'block' }}>{prop.city}</span>
                                        </div>
                                    </label>
                                );
                            })}
                        </div>
                    </div>

                    {/* Permissions as Checkboxes */}
                    <div style={{ marginBottom: '28px' }}>
                        <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '8px' }}>
                            Role Permissions * (Checkboxes)
                        </label>
                        {errors.permissions && <div style={{ color: '#ef4444', fontSize: '12px', marginBottom: '6px' }}>{errors.permissions}</div>}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '10px' }}>
                            {PERMISSION_OPTIONS.map(opt => {
                                const checked = permissions.includes(opt.id);
                                return (
                                    <label
                                        key={opt.id}
                                        style={{
                                            display: 'flex',
                                            alignItems: 'flex-start',
                                            gap: '10px',
                                            padding: '10px 12px',
                                            borderRadius: '6px',
                                            border: `1px solid ${checked ? '#047857' : 'var(--border-color)'}`,
                                            backgroundColor: checked ? 'rgba(4, 120, 87, 0.04)' : 'var(--background-color)',
                                            cursor: 'pointer'
                                        }}
                                    >
                                        <input
                                            type="checkbox"
                                            checked={checked}
                                            onChange={() => handleTogglePermission(opt.id)}
                                            style={{ marginTop: '3px' }}
                                        />
                                        <div>
                                            <strong style={{ fontSize: '13px', color: 'var(--text-primary)' }}>{opt.label}</strong>
                                            <p style={{ margin: '2px 0 0', fontSize: '11.5px', color: 'var(--text-secondary)', lineHeight: 1.35 }}>
                                                {opt.desc}
                                            </p>
                                        </div>
                                    </label>
                                );
                            })}
                        </div>
                    </div>

                    {/* Submit & Reset buttons */}
                    <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', borderTop: '1px solid var(--border-color)', paddingTop: '16px' }}>
                        <button
                            type="button"
                            onClick={handleResetForm}
                            style={{ padding: '8px 16px', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'transparent', fontSize: '13px', cursor: 'pointer' }}
                        >
                            Reset
                        </button>
                        <button
                            type="submit"
                            className="btn"
                            style={{ padding: '8px 22px', fontSize: '13.5px' }}
                        >
                            {editingSubAdmin ? 'Update Sub-Admin' : 'Create Sub-Admin'}
                        </button>
                    </div>
                </form>
            </div>

            {/* Sub-Admins Table */}
            <div className="card" style={{ padding: '24px' }}>
                <h3 style={{ margin: '0 0 4px', fontSize: '18px', fontWeight: 600 }}>
                    Existing Sub-Admins ({subAdmins.length})
                </h3>
                <p style={{ margin: '0 0 16px', fontSize: '13px', color: 'var(--text-secondary)' }}>
                    Super Admin can toggle active state, change permissions, reset passwords, or remove accounts.
                </p>

                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13.5px' }}>
                        <thead>
                            <tr style={{ backgroundColor: 'var(--background-color)', textAlign: 'left', borderBottom: '2px solid var(--border-color)' }}>
                                <th style={{ padding: '10px 12px' }}>Name & Email</th>
                                <th style={{ padding: '10px 12px' }}>Role</th>
                                <th style={{ padding: '10px 12px' }}>Assigned Properties</th>
                                <th style={{ padding: '10px 12px' }}>Permissions</th>
                                <th style={{ padding: '10px 12px' }}>Status</th>
                                <th style={{ padding: '10px 12px', textAlign: 'center' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {subAdmins.map(sub => {
                                const propNames = sub.assignedPropertyIds
                                    .map(id => properties.find(p => p.id === id)?.city || id)
                                    .join(', ');

                                return (
                                    <tr key={sub.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                        <td style={{ padding: '12px' }}>
                                            <strong>{sub.fullName}</strong>
                                            <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                                                {sub.email} • {sub.phone}
                                            </div>
                                        </td>
                                        <td style={{ padding: '12px' }}>
                                            <span style={{
                                                fontSize: '11.5px',
                                                fontWeight: 700,
                                                textTransform: 'uppercase',
                                                padding: '2px 8px',
                                                borderRadius: '4px',
                                                backgroundColor: '#e0e7ff',
                                                color: '#3730a3'
                                            }}>
                                                {sub.role}
                                            </span>
                                        </td>
                                        <td style={{ padding: '12px', fontSize: '12.5px' }}>
                                            {propNames || 'All Properties'}
                                        </td>
                                        <td style={{ padding: '12px', fontSize: '12px' }}>
                                            <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                                                {sub.permissions.map(p => (
                                                    <span key={p} style={{ backgroundColor: 'var(--background-color)', padding: '2px 6px', borderRadius: '4px', border: '1px solid var(--border-color)' }}>
                                                        {p.replace(/_/g, ' ')}
                                                    </span>
                                                ))}
                                            </div>
                                        </td>
                                        <td style={{ padding: '12px' }}>
                                            <StatusBadge status={sub.status} type="user" size="sm" />
                                        </td>
                                        <td style={{ padding: '12px', textAlign: 'center' }}>
                                            <div style={{ display: 'inline-flex', gap: '6px' }}>
                                                <button
                                                    onClick={() => handleStartEdit(sub)}
                                                    title="Edit Sub-Admin"
                                                    style={{ padding: '5px 8px', borderRadius: '4px', border: '1px solid var(--border-color)', backgroundColor: 'var(--surface-color)', cursor: 'pointer' }}
                                                >
                                                    <Edit size={14} />
                                                </button>
                                                <button
                                                    onClick={() => toggleSubAdminStatus(sub.id)}
                                                    title={sub.status === 'active' ? 'Disable Account' : 'Enable Account'}
                                                    style={{ padding: '5px 8px', borderRadius: '4px', border: '1px solid var(--border-color)', backgroundColor: 'var(--surface-color)', cursor: 'pointer', color: sub.status === 'active' ? '#dc2626' : '#059669' }}
                                                >
                                                    {sub.status === 'active' ? <XCircle size={14} /> : <CheckCircle size={14} />}
                                                </button>
                                                <button
                                                    onClick={() => { setResetPassSubAdmin(sub); setNewResetPassword(''); }}
                                                    title="Reset Password"
                                                    style={{ padding: '5px 8px', borderRadius: '4px', border: '1px solid var(--border-color)', backgroundColor: 'var(--surface-color)', cursor: 'pointer', color: '#d97706' }}
                                                >
                                                    <KeyRound size={14} />
                                                </button>
                                                <button
                                                    onClick={() => setSubAdminToDelete(sub)}
                                                    title="Delete Sub-Admin"
                                                    style={{ padding: '5px 8px', borderRadius: '4px', border: '1px solid #fee2e2', backgroundColor: '#fef2f2', cursor: 'pointer', color: '#dc2626' }}
                                                >
                                                    <Trash2 size={14} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Reset Password Modal */}
            {resetPassSubAdmin && (
                <div style={{
                    position: 'fixed',
                    inset: 0,
                    backgroundColor: 'rgba(0,0,0,0.5)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 1100,
                    padding: '20px'
                }}>
                    <form onSubmit={handleConfirmResetPassword} style={{
                        backgroundColor: 'var(--surface-color)',
                        padding: '24px',
                        borderRadius: '10px',
                        maxWidth: '400px',
                        width: '100%',
                        border: '1px solid var(--border-color)'
                    }}>
                        <h3 style={{ margin: '0 0 8px', fontSize: '17px' }}>
                            Reset Password
                        </h3>
                        <p style={{ margin: '0 0 14px', fontSize: '13px', color: 'var(--text-secondary)' }}>
                            Enter a new temporary password for <strong>{resetPassSubAdmin.fullName}</strong> ({resetPassSubAdmin.email}).
                        </p>
                        <input
                            type="text"
                            required
                            placeholder="New password (min 6 chars)"
                            value={newResetPassword}
                            onChange={(e) => setNewResetPassword(e.target.value)}
                            style={{ width: '100%', padding: '9px 12px', borderRadius: '6px', border: '1px solid var(--border-color)', fontSize: '13px', marginBottom: '16px' }}
                        />
                        <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                            <button
                                type="button"
                                onClick={() => setResetPassSubAdmin(null)}
                                style={{ padding: '7px 14px', borderRadius: '4px', border: '1px solid var(--border-color)', backgroundColor: 'transparent', fontSize: '12.5px', cursor: 'pointer' }}
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="btn"
                                style={{ padding: '7px 16px', fontSize: '12.5px' }}
                            >
                                Update Password
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Delete Sub-Admin Confirmation Modal */}
            <ConfirmModal
                isOpen={!!subAdminToDelete}
                title={`Delete Sub-Admin "${subAdminToDelete?.fullName}"?`}
                message={`Are you sure you want to permanently delete the sub-admin account for "${subAdminToDelete?.fullName}" (${subAdminToDelete?.email})? They will immediately lose access to the portal.`}
                confirmText="Yes, Delete Account"
                variant="danger"
                onConfirm={() => {
                    if (subAdminToDelete) {
                        deleteSubAdmin(subAdminToDelete.id);
                        setSubAdminToDelete(null);
                    }
                }}
                onCancel={() => setSubAdminToDelete(null)}
            />
        </div>
    );
};
