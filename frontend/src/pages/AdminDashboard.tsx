import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { AdminDataProvider, useAdminData } from '../context/AdminDataContext';
import { AdminLayout, type AdminSection } from '../components/admin/AdminLayout';
import { DashboardView } from './admin/DashboardView';
import { AddPropertyView } from './admin/AddPropertyView';
import { EditPropertyView } from './admin/EditPropertyView';
import { SitePhotosView } from './admin/SitePhotosView';
import { RoomStatusView } from './admin/RoomStatusView';
import { SubAdminsView } from './admin/SubAdminsView';

const AdminDashboardContent: React.FC = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const { currentAdmin } = useAdminData();

    // Active Section tab
    const tabParam = searchParams.get('tab') as AdminSection | null;
    const [activeSection, setActiveSection] = useState<AdminSection>(tabParam || 'dashboard');

    useEffect(() => {
        if (tabParam && ['dashboard', 'add-property', 'edit-property', 'site-photos', 'room-status', 'sub-admins'].includes(tabParam)) {
            setActiveSection(tabParam);
        }
    }, [tabParam]);

    const handleSelectSection = (section: AdminSection) => {
        setActiveSection(section);
        setSearchParams({ tab: section });
    };

    // Permission check for current user
    const hasPermission = (section: AdminSection): boolean => {
        if (currentAdmin.role === 'super_admin') return true;

        switch (section) {
            case 'dashboard':
                return currentAdmin.permissions.includes('view_dashboard');
            case 'add-property':
            case 'edit-property':
            case 'site-photos':
                return currentAdmin.permissions.includes('edit_properties');
            case 'room-status':
                return currentAdmin.permissions.includes('change_room_status');
            case 'sub-admins':
                return false; // Sub-admins can NEVER access sub-admin manager
            default:
                return true;
        }
    };

    const isPermitted = hasPermission(activeSection);

    return (
        <AdminLayout
            activeSection={activeSection}
            onSelectSection={handleSelectSection}
        >
            {isPermitted ? (
                <>
                    {activeSection === 'dashboard' && <DashboardView />}
                    {activeSection === 'add-property' && <AddPropertyView />}
                    {activeSection === 'edit-property' && <EditPropertyView />}
                    {activeSection === 'site-photos' && <SitePhotosView />}
                    {activeSection === 'room-status' && <RoomStatusView />}
                    {activeSection === 'sub-admins' && <SubAdminsView />}
                </>
            ) : (
                <div style={{ maxWidth: '580px', margin: '40px auto', textAlign: 'center' }}>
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
                            Access Restricted by Permission
                        </h2>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: 1.5, marginBottom: '20px' }}>
                            Your assigned sub-admin role (<strong>{currentAdmin.subAdminRoleTitle || 'Sub-Admin'}</strong>) does not have permission to access the <strong>{activeSection.replace('-', ' ')}</strong> section.
                        </p>
                        <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
                            <button
                                onClick={() => handleSelectSection('dashboard')}
                                className="btn"
                                style={{ padding: '8px 16px', fontSize: '13px' }}
                            >
                                Return to Dashboard
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
};

const AdminDashboard: React.FC = () => {
    return (
        <AdminDataProvider>
            <AdminDashboardContent />
        </AdminDataProvider>
    );
};

export default AdminDashboard;
