import React from 'react';
import { Building2, MapPin } from 'lucide-react';
import type { Property, CurrentAdminUser } from '../../types/admin';

interface PropertySelectorProps {
    properties: Property[];
    selectedPropertyId: string;
    onSelectProperty: (propertyId: string) => void;
    currentAdmin: CurrentAdminUser;
}

export const PropertySelector: React.FC<PropertySelectorProps> = ({
    properties,
    selectedPropertyId,
    onSelectProperty,
    currentAdmin
}) => {
    const isSuperAdmin = currentAdmin.role === 'super_admin';
    const assignedIds = currentAdmin.assignedPropertyIds || [];

    // Filter properties visible to this user
    const visibleProperties = isSuperAdmin
        ? properties
        : properties.filter(p => {
            const strId = String(p.dbId || p.id.replace(/\D/g, ''));
            return assignedIds.map(String).includes(strId) || assignedIds.includes(p.id);
        });

    // Sub-Admin with exactly 1 property: show property badge in header without dropdown
    if (!isSuperAdmin && visibleProperties.length === 1) {
        const singleProp = visibleProperties[0];
        return (
            <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '8px 16px',
                borderRadius: '8px',
                backgroundColor: 'rgba(37, 99, 235, 0.08)',
                border: '1px solid rgba(37, 99, 235, 0.25)',
                color: '#1d4ed8'
            }}>
                <Building2 size={18} />
                <div>
                    <span style={{ fontSize: '11px', textTransform: 'uppercase', fontWeight: 700, display: 'block', opacity: 0.8 }}>
                        Assigned Property
                    </span>
                    <span style={{ fontSize: '14.5px', fontWeight: 800 }}>
                        {singleProp.name || singleProp.hotel_name}
                    </span>
                    <span style={{ fontSize: '12px', marginLeft: '6px', color: '#475569' }}>
                        ({singleProp.city})
                    </span>
                </div>
            </div>
        );
    }

    return (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '5px' }}>
                <Building2 size={16} /> Property:
            </span>

            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {/* All Properties button only visible to Super Admin or if multiple assigned */}
                {isSuperAdmin && (
                    <button
                        type="button"
                        onClick={() => onSelectProperty('all')}
                        style={{
                            padding: '6px 14px',
                            borderRadius: '20px',
                            border: `1.5px solid ${selectedPropertyId === 'all' ? 'var(--primary-color)' : 'var(--border-color)'}`,
                            backgroundColor: selectedPropertyId === 'all' ? 'rgba(211, 47, 47, 0.08)' : 'var(--surface-color)',
                            color: selectedPropertyId === 'all' ? 'var(--primary-color)' : 'var(--text-primary)',
                            fontSize: '12.5px',
                            fontWeight: selectedPropertyId === 'all' ? 700 : 500,
                            cursor: 'pointer',
                            transition: 'all 0.18s ease'
                        }}
                    >
                        All Properties
                    </button>
                )}

                {visibleProperties.map(prop => {
                    const propKey = String(prop.dbId || prop.id);
                    const isSelected = selectedPropertyId === propKey || selectedPropertyId === prop.id;

                    return (
                        <button
                            key={prop.id}
                            type="button"
                            onClick={() => onSelectProperty(propKey)}
                            style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '5px',
                                padding: '6px 14px',
                                borderRadius: '20px',
                                border: `1.5px solid ${isSelected ? 'var(--primary-color)' : 'var(--border-color)'}`,
                                backgroundColor: isSelected ? 'rgba(211, 47, 47, 0.08)' : 'var(--surface-color)',
                                color: isSelected ? 'var(--primary-color)' : 'var(--text-primary)',
                                fontSize: '12.5px',
                                fontWeight: isSelected ? 700 : 500,
                                cursor: 'pointer',
                                transition: 'all 0.18s ease'
                            }}
                        >
                            <MapPin size={12} style={{ opacity: 0.7 }} />
                            <span>{prop.name || prop.hotel_name}</span>
                        </button>
                    );
                })}
            </div>
        </div>
    );
};
