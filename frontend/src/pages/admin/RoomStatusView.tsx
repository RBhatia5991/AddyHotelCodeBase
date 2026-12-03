import React, { useState } from 'react';
import { CheckSquare, Square, History } from 'lucide-react';
import { useAdminData } from '../../context/AdminDataContext';
import { StatusBadge } from '../../components/admin/StatusBadge';
import type { RoomStatus } from '../../types/admin';

export const RoomStatusView: React.FC = () => {
    const { properties, rooms, statusLogs, changeRoomStatus, bulkChangeRoomStatus } = useAdminData();

    // Property Selection
    const [selectedPropertyId, setSelectedPropertyId] = useState<string>(properties[0]?.id || 'prop-1');

    // Filter by room status within the property
    const [statusFilter, setStatusFilter] = useState<string>('all');

    // Room Selection for Bulk Update
    const [selectedRoomIds, setSelectedRoomIds] = useState<string[]>([]);
    const [bulkStatus, setBulkStatus] = useState<RoomStatus>('available');
    const [bulkNote, setBulkNote] = useState('');

    // Individual room quick edit note tracking
    const [roomNotes, setRoomNotes] = useState<Record<string, string>>({});

    // Filter rooms for active property
    const propertyRooms = rooms.filter(r => r.propertyId === selectedPropertyId);
    const displayedRooms = propertyRooms.filter(r => statusFilter === 'all' || r.status === statusFilter);

    // Bulk selection handlers
    const handleToggleSelectRoom = (roomId: string) => {
        setSelectedRoomIds(prev => 
            prev.includes(roomId) ? prev.filter(id => id !== roomId) : [...prev, roomId]
        );
    };

    const handleSelectAll = () => {
        setSelectedRoomIds(displayedRooms.map(r => r.id));
    };

    const handleDeselectAll = () => {
        setSelectedRoomIds([]);
    };

    const handleApplyBulkStatus = () => {
        if (selectedRoomIds.length === 0) return;
        bulkChangeRoomStatus(selectedRoomIds, bulkStatus, bulkNote || undefined);
        setSelectedRoomIds([]);
        setBulkNote('');
    };

    const handleSingleStatusChange = (roomId: string, newStatus: RoomStatus) => {
        const note = roomNotes[roomId];
        changeRoomStatus(roomId, newStatus, note);
        setRoomNotes(prev => ({ ...prev, [roomId]: '' }));
    };

    return (
        <div>
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '14px' }}>
                <div>
                    <h1 style={{ fontSize: '24px', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>
                        Change Room Status
                    </h1>
                    <p style={{ margin: '4px 0 0', color: 'var(--text-secondary)', fontSize: '13.5px' }}>
                        Manage daily housekeeping, mark occupied reservations, or schedule maintenance.
                    </p>
                </div>

                {/* Property Selector */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)' }}>
                        Select Property:
                    </span>
                    <select
                        value={selectedPropertyId}
                        onChange={(e) => { 
                            setSelectedPropertyId(e.target.value); 
                            setSelectedRoomIds([]); 
                        }}
                        style={{
                            padding: '8px 14px',
                            borderRadius: '6px',
                            border: '1px solid var(--border-color)',
                            backgroundColor: 'var(--surface-color)',
                            color: 'var(--text-primary)',
                            fontSize: '13.5px',
                            fontWeight: 600,
                            cursor: 'pointer'
                        }}
                    >
                        {properties.map(p => (
                            <option key={p.id} value={p.id}>{p.name} ({p.city})</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Quick Status Filters & Bulk Action Bar */}
            <div className="card" style={{ padding: '16px 20px', marginBottom: '24px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
                    {/* Filter Pills */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        <span style={{ fontSize: '12.5px', fontWeight: 600, color: 'var(--text-secondary)' }}>
                            Filter:
                        </span>
                        {[
                            { key: 'all', label: `All (${propertyRooms.length})` },
                            { key: 'available', label: `Available (${propertyRooms.filter(r => r.status === 'available').length})` },
                            { key: 'occupied', label: `Occupied (${propertyRooms.filter(r => r.status === 'occupied').length})` },
                            { key: 'maintenance', label: `Maintenance (${propertyRooms.filter(r => r.status === 'maintenance').length})` },
                            { key: 'cleaning', label: `Cleaning (${propertyRooms.filter(r => r.status === 'cleaning').length})` },
                            { key: 'blocked', label: `Blocked (${propertyRooms.filter(r => r.status === 'blocked').length})` }
                        ].map(f => (
                            <button
                                key={f.key}
                                onClick={() => setStatusFilter(f.key)}
                                style={{
                                    padding: '5px 12px',
                                    borderRadius: '20px',
                                    border: '1px solid var(--border-color)',
                                    backgroundColor: statusFilter === f.key ? 'var(--primary-color)' : 'var(--background-color)',
                                    color: statusFilter === f.key ? '#fff' : 'var(--text-primary)',
                                    fontSize: '12px',
                                    fontWeight: 600,
                                    cursor: 'pointer'
                                }}
                            >
                                {f.label}
                            </button>
                        ))}
                    </div>

                    {/* Bulk Selection Actions */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <button
                            onClick={selectedRoomIds.length === displayedRooms.length ? handleDeselectAll : handleSelectAll}
                            style={{
                                padding: '6px 12px',
                                borderRadius: '6px',
                                border: '1px solid var(--border-color)',
                                backgroundColor: 'var(--background-color)',
                                color: 'var(--text-primary)',
                                fontSize: '12px',
                                fontWeight: 500,
                                cursor: 'pointer'
                            }}
                        >
                            {selectedRoomIds.length === displayedRooms.length ? 'Deselect All' : 'Select All'}
                        </button>
                        <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)' }}>
                            {selectedRoomIds.length} room{selectedRoomIds.length === 1 ? '' : 's'} selected
                        </span>
                    </div>
                </div>

                {/* Bulk Action Toolbar (Active when rooms are selected) */}
                {selectedRoomIds.length > 0 && (
                    <div style={{
                        marginTop: '14px',
                        paddingTop: '14px',
                        borderTop: '1px solid var(--border-color)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        flexWrap: 'wrap',
                        gap: '12px',
                        backgroundColor: 'rgba(211, 47, 47, 0.04)',
                        padding: '12px 14px',
                        borderRadius: '6px'
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                            <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--primary-color)' }}>
                                Bulk Status Action:
                            </span>
                            <select
                                value={bulkStatus}
                                onChange={(e) => setBulkStatus(e.target.value as RoomStatus)}
                                style={{
                                    padding: '6px 10px',
                                    borderRadius: '4px',
                                    border: '1px solid var(--border-color)',
                                    fontSize: '13px',
                                    fontWeight: 600,
                                    backgroundColor: 'var(--surface-color)',
                                    color: 'var(--text-primary)'
                                }}
                            >
                                <option value="available">Set to Available (Green)</option>
                                <option value="occupied">Set to Occupied (Red)</option>
                                <option value="maintenance">Set to Maintenance (Amber)</option>
                                <option value="cleaning">Set to Cleaning (Amber)</option>
                                <option value="blocked">Set to Blocked (Grey)</option>
                            </select>

                            <input
                                type="text"
                                placeholder="Optional note (e.g. 2nd floor sanitization complete)"
                                value={bulkNote}
                                onChange={(e) => setBulkNote(e.target.value)}
                                style={{
                                    padding: '6px 10px',
                                    borderRadius: '4px',
                                    border: '1px solid var(--border-color)',
                                    fontSize: '12.5px',
                                    width: '260px',
                                    backgroundColor: 'var(--surface-color)',
                                    color: 'var(--text-primary)'
                                }}
                            />
                        </div>

                        <div style={{ display: 'flex', gap: '8px' }}>
                            <button
                                onClick={handleDeselectAll}
                                style={{ padding: '6px 12px', borderRadius: '4px', border: '1px solid var(--border-color)', backgroundColor: 'transparent', fontSize: '12px', cursor: 'pointer' }}
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleApplyBulkStatus}
                                className="btn"
                                style={{ padding: '6px 16px', fontSize: '12.5px' }}
                            >
                                Apply to {selectedRoomIds.length} Rooms
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Room Cards Grid */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                gap: '16px',
                marginBottom: '36px'
            }}>
                {displayedRooms.map(room => {
                    const isSelected = selectedRoomIds.includes(room.id);
                    const currentNote = roomNotes[room.id] !== undefined ? roomNotes[room.id] : (room.note || '');

                    // Border indicator based on status
                    const statusBorderColor = 
                        room.status === 'available' ? '#10b981' :
                        room.status === 'occupied' ? '#ef4444' :
                        room.status === 'maintenance' ? '#f59e0b' :
                        room.status === 'cleaning' ? '#d97706' : '#6b7280';

                    return (
                        <div
                            key={room.id}
                            className="card"
                            style={{
                                padding: '18px',
                                borderLeft: `5px solid ${statusBorderColor}`,
                                backgroundColor: isSelected ? 'rgba(37, 99, 235, 0.03)' : 'var(--surface-color)',
                                borderTop: isSelected ? '2px solid #2563eb' : '1px solid var(--border-color)',
                                borderRight: isSelected ? '2px solid #2563eb' : '1px solid var(--border-color)',
                                borderBottom: isSelected ? '2px solid #2563eb' : '1px solid var(--border-color)',
                                position: 'relative'
                            }}
                        >
                            {/* Card Top: Checkbox, Room Number & Status Badge */}
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <button
                                        type="button"
                                        onClick={() => handleToggleSelectRoom(room.id)}
                                        style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, color: isSelected ? '#2563eb' : 'var(--text-secondary)' }}
                                        title={isSelected ? 'Deselect room' : 'Select for bulk action'}
                                    >
                                        {isSelected ? <CheckSquare size={18} /> : <Square size={18} />}
                                    </button>
                                    <strong style={{ fontSize: '18px', color: 'var(--text-primary)' }}>
                                        Room {room.roomNumber}
                                    </strong>
                                </div>
                                <StatusBadge status={room.status} type="room" size="md" />
                            </div>

                            {/* Room Specs */}
                            <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)', marginBottom: '14px', lineHeight: 1.4 }}>
                                <div>
                                    <strong>{room.roomType}</strong> • Floor {room.floor || 1} • Cap: {room.capacity} • <span style={{
                                        display: 'inline-block',
                                        padding: '1px 6px',
                                        borderRadius: '10px',
                                        fontSize: '11px',
                                        fontWeight: 600,
                                        backgroundColor: room.has_ac ? '#eff6ff' : '#f3f4f6',
                                        color: room.has_ac ? '#1d4ed8' : '#6b7280',
                                        border: `1px solid ${room.has_ac ? '#bfdbfe' : '#e5e7eb'}`
                                    }}>{room.has_ac ? '❄️ AC' : 'Non-AC'}</span>
                                </div>
                                <div>Nightly Rate: <strong>₹{room.pricePerNight}</strong></div>
                            </div>

                            {/* Quick Action Status Buttons */}
                            <div style={{ marginBottom: '12px' }}>
                                <div style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px', textTransform: 'uppercase' }}>
                                    Quick Status Change:
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px' }}>
                                    <button
                                        onClick={() => handleSingleStatusChange(room.id, 'available')}
                                        disabled={room.status === 'available'}
                                        style={{
                                            padding: '5px',
                                            borderRadius: '4px',
                                            fontSize: '11px',
                                            fontWeight: 600,
                                            border: '1px solid #a7f3d0',
                                            backgroundColor: room.status === 'available' ? '#ecfdf5' : 'var(--background-color)',
                                            color: '#047857',
                                            cursor: room.status === 'available' ? 'default' : 'pointer'
                                        }}
                                    >
                                        Available
                                    </button>
                                    <button
                                        onClick={() => handleSingleStatusChange(room.id, 'occupied')}
                                        disabled={room.status === 'occupied'}
                                        style={{
                                            padding: '5px',
                                            borderRadius: '4px',
                                            fontSize: '11px',
                                            fontWeight: 600,
                                            border: '1px solid #fecaca',
                                            backgroundColor: room.status === 'occupied' ? '#fef2f2' : 'var(--background-color)',
                                            color: '#b91c1c',
                                            cursor: room.status === 'occupied' ? 'default' : 'pointer'
                                        }}
                                    >
                                        Occupied
                                    </button>
                                    <button
                                        onClick={() => handleSingleStatusChange(room.id, 'cleaning')}
                                        disabled={room.status === 'cleaning'}
                                        style={{
                                            padding: '5px',
                                            borderRadius: '4px',
                                            fontSize: '11px',
                                            fontWeight: 600,
                                            border: '1px solid #fcd34d',
                                            backgroundColor: room.status === 'cleaning' ? '#fef3c7' : 'var(--background-color)',
                                            color: '#92400e',
                                            cursor: room.status === 'cleaning' ? 'default' : 'pointer'
                                        }}
                                    >
                                        Cleaning
                                    </button>
                                    <button
                                        onClick={() => handleSingleStatusChange(room.id, 'maintenance')}
                                        disabled={room.status === 'maintenance'}
                                        style={{
                                            padding: '5px',
                                            borderRadius: '4px',
                                            fontSize: '11px',
                                            fontWeight: 600,
                                            border: '1px solid #fde68a',
                                            backgroundColor: room.status === 'maintenance' ? '#fffbeb' : 'var(--background-color)',
                                            color: '#b45309',
                                            cursor: room.status === 'maintenance' ? 'default' : 'pointer'
                                        }}
                                    >
                                        Maintenance
                                    </button>
                                    <button
                                        onClick={() => handleSingleStatusChange(room.id, 'blocked')}
                                        disabled={room.status === 'blocked'}
                                        style={{
                                            gridColumn: 'span 2',
                                            padding: '5px',
                                            borderRadius: '4px',
                                            fontSize: '11px',
                                            fontWeight: 600,
                                            border: '1px solid #e5e7eb',
                                            backgroundColor: room.status === 'blocked' ? '#f3f4f6' : 'var(--background-color)',
                                            color: '#4b5563',
                                            cursor: room.status === 'blocked' ? 'default' : 'pointer'
                                        }}
                                    >
                                        Block Room
                                    </button>
                                </div>
                            </div>

                            {/* Optional Note Field */}
                            <div>
                                <input
                                    type="text"
                                    placeholder="Add status note (e.g. geyser fixed)..."
                                    value={currentNote}
                                    onChange={(e) => setRoomNotes(prev => ({ ...prev, [room.id]: e.target.value }))}
                                    style={{
                                        width: '100%',
                                        padding: '5px 8px',
                                        borderRadius: '4px',
                                        border: '1px solid var(--border-color)',
                                        fontSize: '12px',
                                        backgroundColor: 'var(--background-color)',
                                        color: 'var(--text-primary)'
                                    }}
                                />
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Recent Changes Activity Log */}
            <div className="card" style={{ padding: '24px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
                    <History size={18} style={{ color: 'var(--primary-color)' }} />
                    <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 600, color: 'var(--text-primary)' }}>
                        Recent Room Status Changes Log
                    </h3>
                </div>
                <p style={{ margin: '0 0 16px', fontSize: '12.5px', color: 'var(--text-secondary)' }}>
                    Audit trail tracking who updated which room, timestamp, and notes.
                </p>

                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                        <thead>
                            <tr style={{ backgroundColor: 'var(--background-color)', borderBottom: '1px solid var(--border-color)', textAlign: 'left' }}>
                                <th style={{ padding: '8px 12px' }}>Timestamp</th>
                                <th style={{ padding: '8px 12px' }}>Room</th>
                                <th style={{ padding: '8px 12px' }}>Property</th>
                                <th style={{ padding: '8px 12px' }}>Transition</th>
                                <th style={{ padding: '8px 12px' }}>Changed By</th>
                                <th style={{ padding: '8px 12px' }}>Note</th>
                            </tr>
                        </thead>
                        <tbody>
                            {statusLogs.slice(0, 10).map(log => (
                                <tr key={log.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                    <td style={{ padding: '10px 12px', color: 'var(--text-secondary)', fontSize: '12px' }}>
                                        {log.timestamp}
                                    </td>
                                    <td style={{ padding: '10px 12px', fontWeight: 700 }}>
                                        Room {log.roomNumber}
                                    </td>
                                    <td style={{ padding: '10px 12px' }}>
                                        {log.propertyName.replace('Maa Bandi Guest House - ', '')}
                                    </td>
                                    <td style={{ padding: '10px 12px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                            <StatusBadge status={log.oldStatus} type="room" size="sm" />
                                            <span>→</span>
                                            <StatusBadge status={log.newStatus} type="room" size="sm" />
                                        </div>
                                    </td>
                                    <td style={{ padding: '10px 12px', fontSize: '12.5px' }}>
                                        {log.changedBy}
                                    </td>
                                    <td style={{ padding: '10px 12px', color: 'var(--text-secondary)', fontSize: '12px' }}>
                                        {log.note || '—'}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};
