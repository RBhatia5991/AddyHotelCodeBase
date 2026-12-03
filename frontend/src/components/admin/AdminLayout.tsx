import React, { useState } from 'react';
import {
    LayoutDashboard, PlusCircle, Edit, BedDouble,
    UserCheck, Menu, X, LogOut, ExternalLink,
    RefreshCw, Users, Flower2, Moon, Sun, Image as ImageIcon
} from 'lucide-react';
import { BRAND } from '../../config/brand';
import { useAdminData } from '../../context/AdminDataContext';
import { ToastContainer } from './ToastContainer';
import { SwitchUserModal } from '../../pages/admin/SwitchUserModal';

export type AdminSection =
    | 'dashboard'
    | 'add-property'
    | 'edit-property'
    | 'site-photos'
    | 'room-status'
    | 'sub-admins';

interface AdminLayoutProps {
    activeSection: AdminSection;
    onSelectSection: (section: AdminSection) => void;
    children: React.ReactNode;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({
    activeSection,
    onSelectSection,
    children
}) => {
    const { currentAdmin, properties, resetToDefaults } = useAdminData();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isSwitchUserOpen, setIsSwitchUserOpen] = useState(false);
    const [isDark, setIsDark] = useState(() => document.body.classList.contains('dark'));

    const isSuperAdmin = currentAdmin.role === 'super_admin';

    const assignedPropNames = (currentAdmin.assignedPropertyIds || []).map(id => {
        const prop = properties.find(p => p.dbId === Number(id) || p.id === String(id) || p.id === `prop-${id}`);
        return prop?.name || prop?.hotel_name;
    }).filter(Boolean);

    const roleBadgeText = isSuperAdmin
        ? 'Super Admin'
        : (assignedPropNames.length > 0
            ? `Sub-Admin · ${assignedPropNames[0]}`
            : `Sub-Admin · ${currentAdmin.subAdminRoleTitle || 'Staff'}`);

    const navItems = [
        ...(isSuperAdmin || currentAdmin.permissions.includes('view_dashboard') ? [
            { id: 'dashboard' as AdminSection, label: 'Dashboard', icon: <LayoutDashboard size={17} /> }
        ] : []),
        ...(isSuperAdmin ? [
            { id: 'add-property' as AdminSection, label: 'Add Guest House / Hotel', icon: <PlusCircle size={17} /> },
            { id: 'edit-property' as AdminSection, label: 'Edit Guest House / Hotel', icon: <Edit size={17} /> },
            { id: 'site-photos' as AdminSection, label: 'Site Photos & Covers', icon: <ImageIcon size={17} /> }
        ] : []),
        ...(isSuperAdmin || currentAdmin.permissions.includes('change_room_status') ? [
            { id: 'room-status' as AdminSection, label: 'Change Room Status', icon: <BedDouble size={17} /> }
        ] : []),
        ...(isSuperAdmin ? [
            { id: 'sub-admins' as AdminSection, label: 'Add Sub-Admins', icon: <UserCheck size={17} /> }
        ] : [])
    ];

    const handleNavClick = (sectionId: AdminSection) => {
        onSelectSection(sectionId);
        setIsMobileMenuOpen(false);
    };

    const toggleDarkMode = () => {
        const next = !isDark;
        setIsDark(next);
        document.body.classList.toggle('dark', next);
        localStorage.setItem('theme', next ? 'dark' : 'light');
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.dispatchEvent(new Event('auth-change'));
        window.location.href = '/login';
    };

    const pageTitle = activeSection === 'dashboard'
        ? 'Analytics & Bookings'
        : activeSection === 'add-property'
            ? 'Property Onboarding'
            : activeSection === 'edit-property'
                ? 'Property & Inventory Editor'
                : activeSection === 'site-photos'
                    ? 'Site Photos & Covers'
                    : activeSection === 'room-status'
                        ? 'Live Room Status'
                        : 'Sub-Admin Permissions';

    return (
        <div className="admin-shell">
            {isMobileMenuOpen && (
                <div
                    onClick={() => setIsMobileMenuOpen(false)}
                    style={{
                        position: 'fixed',
                        inset: 0,
                        backgroundColor: 'rgba(28, 22, 18, 0.45)',
                        zIndex: 900
                    }}
                />
            )}

            {/* Calm Light Sidebar */}
            <aside className={`admin-sidebar ${isMobileMenuOpen ? 'open' : ''}`} aria-label="Admin navigation">
                <div style={{
                    padding: '18px 20px',
                    borderBottom: '1px solid var(--c-border)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 10
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                        <span className="brand-mark" style={{ width: 34, height: 34, flexShrink: 0, borderColor: 'var(--c-border)' }}>
                            <Flower2 size={16} />
                        </span>
                        <div style={{ minWidth: 0 }}>
                            <div className="brand-name" style={{ fontSize: 17, color: 'var(--c-text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                {BRAND.name}
                            </div>
                            <div style={{ fontSize: 10, letterSpacing: '0.16em', textTransform: 'uppercase', color: 'var(--c-text-muted)' }}>
                                Management Portal
                            </div>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="icon-btn admin-mobile-only"
                        style={{ borderColor: 'var(--c-border)', width: 32, height: 32 }}
                        aria-label="Close sidebar"
                    >
                        <X size={16} />
                    </button>
                </div>

                <nav style={{ padding: '16px 12px', flex: 1, display: 'flex', flexDirection: 'column', gap: 4 }}>
                    <div style={{ fontSize: 10.5, fontWeight: 600, textTransform: 'uppercase', color: 'var(--c-text-muted)', padding: '6px 14px', letterSpacing: '0.14em' }}>
                        Workspace
                    </div>

                    {navItems.map(item => {
                        const isActive = activeSection === item.id;
                        return (
                            <button
                                key={item.id}
                                type="button"
                                onClick={() => handleNavClick(item.id)}
                                className={`admin-nav-btn ${isActive ? 'active' : ''}`}
                            >
                                <span style={{ color: isActive ? 'var(--c-maroon)' : 'var(--c-text-muted)', display: 'flex' }}>
                                    {item.icon}
                                </span>
                                <span>{item.label}</span>
                            </button>
                        );
                    })}
                </nav>

                <div style={{ padding: 16, borderTop: '1px solid var(--c-border)', background: 'var(--c-bg)', display: 'grid', gap: 8 }}>
                    <button
                        type="button"
                        onClick={() => setIsSwitchUserOpen(true)}
                        className="btn-outline"
                        style={{ width: '100%', justifyContent: 'center', padding: '8px 12px', fontSize: 12.5, background: 'var(--c-surface)' }}
                    >
                        <Users size={14} /> Switch Admin Role
                    </button>

                    <a
                        href="/rooms"
                        className="muted"
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: 6,
                            padding: '6px 8px',
                            fontSize: 12.5
                        }}
                    >
                        <ExternalLink size={13} /> View Guest Website
                    </a>
                </div>
            </aside>

            {/* Main Content */}
            <div className="admin-main">
                <header className="admin-topbar">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <button
                            type="button"
                            onClick={() => setIsMobileMenuOpen(true)}
                            className="icon-btn admin-mobile-only"
                            style={{ borderColor: 'var(--c-border)' }}
                            aria-label="Open sidebar menu"
                        >
                            <Menu size={18} />
                        </button>
                        <h1 style={{ fontSize: '1.35rem', color: 'var(--c-text)', margin: 0 }}>
                            {pageTitle}
                        </h1>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <button
                            type="button"
                            onClick={resetToDefaults}
                            title="Reset demo properties and bookings to defaults"
                            className="btn-outline"
                            style={{ padding: '6px 12px', fontSize: 12, borderRadius: 'var(--radius-sm)' }}
                        >
                            <RefreshCw size={12} /> Reset Data
                        </button>

                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <div style={{ textAlign: 'right' }}>
                                <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--c-text)', lineHeight: 1.2 }}>
                                    {currentAdmin.name}
                                </div>
                                <div className="muted" style={{ fontSize: 11, lineHeight: 1.2 }}>
                                    {currentAdmin.email}
                                </div>
                            </div>

                            <span
                                className="badge"
                                style={{
                                    background: isSuperAdmin ? 'var(--c-maroon-soft)' : 'var(--c-gold-soft)',
                                    color: isSuperAdmin ? 'var(--c-maroon)' : 'var(--c-warning)'
                                }}
                            >
                                {roleBadgeText}
                            </span>
                        </div>

                        <button
                            type="button"
                            onClick={toggleDarkMode}
                            className="icon-btn"
                            style={{ borderColor: 'var(--c-border)', color: 'var(--c-text)', width: 34, height: 34 }}
                            aria-label="Toggle dark mode"
                        >
                            {isDark ? <Sun size={15} /> : <Moon size={15} />}
                        </button>

                        <button
                            type="button"
                            onClick={handleLogout}
                            title="Logout from admin session"
                            className="btn-outline"
                            style={{ padding: '6px 12px', fontSize: 12.5, borderRadius: 'var(--radius-sm)' }}
                        >
                            <LogOut size={14} /> Logout
                        </button>
                    </div>
                </header>

                <main style={{ padding: 28, flex: 1, minWidth: 0 }}>
                    {children}
                </main>
            </div>

            <ToastContainer />
            <SwitchUserModal
                isOpen={isSwitchUserOpen}
                onClose={() => setIsSwitchUserOpen(false)}
            />
        </div>
    );
};
