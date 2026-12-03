import React, { useState } from 'react';
import { Calendar, ChevronDown, Check, Loader2 } from 'lucide-react';

export type DatePreset = 
    | 'today' 
    | 'yesterday' 
    | 'last_7_days' 
    | 'this_month' 
    | 'last_month' 
    | 'this_year' 
    | 'custom';

export interface DateRange {
    from: string; // YYYY-MM-DD
    to: string;   // YYYY-MM-DD
    preset: DatePreset;
    label: string;
}

interface DateRangeFilterProps {
    dateRange: DateRange;
    onChange: (newRange: DateRange) => void;
    isLoading?: boolean;
}

const PRESET_OPTIONS: { id: DatePreset; label: string }[] = [
    { id: 'today', label: 'Today' },
    { id: 'yesterday', label: 'Yesterday' },
    { id: 'last_7_days', label: 'Last 7 days' },
    { id: 'this_month', label: 'This month' },
    { id: 'last_month', label: 'Last month' },
    { id: 'this_year', label: 'This year' },
    { id: 'custom', label: 'Custom range' }
];

export function computePresetRange(preset: DatePreset, customStart?: string, customEnd?: string): DateRange {
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    const toDateStr = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

    const todayStr = toDateStr(now);

    switch (preset) {
        case 'today':
            return {
                from: todayStr,
                to: todayStr,
                preset: 'today',
                label: `Today (${todayStr})`
            };

        case 'yesterday': {
            const y = new Date(now);
            y.setDate(y.getDate() - 1);
            const yStr = toDateStr(y);
            return {
                from: yStr,
                to: yStr,
                preset: 'yesterday',
                label: `Yesterday (${yStr})`
            };
        }

        case 'last_7_days': {
            const start = new Date(now);
            start.setDate(start.getDate() - 6);
            return {
                from: toDateStr(start),
                to: todayStr,
                preset: 'last_7_days',
                label: `${toDateStr(start)} - ${todayStr}`
            };
        }

        case 'this_month': {
            const start = new Date(now.getFullYear(), now.getMonth(), 1);
            const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
            return {
                from: toDateStr(start),
                to: toDateStr(end),
                preset: 'this_month',
                label: `${toDateStr(start)} - ${toDateStr(end)}`
            };
        }

        case 'last_month': {
            const start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
            const end = new Date(now.getFullYear(), now.getMonth(), 0);
            return {
                from: toDateStr(start),
                to: toDateStr(end),
                preset: 'last_month',
                label: `${toDateStr(start)} - ${toDateStr(end)}`
            };
        }

        case 'this_year': {
            const start = new Date(now.getFullYear(), 0, 1);
            const end = new Date(now.getFullYear(), 11, 31);
            return {
                from: toDateStr(start),
                to: toDateStr(end),
                preset: 'this_year',
                label: `${toDateStr(start)} - ${toDateStr(end)}`
            };
        }

        case 'custom': {
            const from = customStart || todayStr;
            const to = customEnd || todayStr;
            return {
                from,
                to,
                preset: 'custom',
                label: `${from} - ${to}`
            };
        }
    }
}

export const DateRangeFilter: React.FC<DateRangeFilterProps> = ({
    dateRange,
    onChange,
    isLoading = false
}) => {
    const [isOpen, setIsOpen] = useState(false);
    const [customFrom, setCustomFrom] = useState(dateRange.from);
    const [customTo, setCustomTo] = useState(dateRange.to);
    const [errorMsg, setErrorMsg] = useState('');

    const handleSelectPreset = (preset: DatePreset) => {
        if (preset === 'custom') {
            // Stay open to let user pick custom dates
            return;
        }
        setErrorMsg('');
        const computed = computePresetRange(preset);
        onChange(computed);
        setIsOpen(false);
    };

    const handleApplyCustom = (e: React.FormEvent) => {
        e.preventDefault();
        if (!customFrom || !customTo) {
            setErrorMsg('Please select both start and end dates.');
            return;
        }
        if (customFrom > customTo) {
            setErrorMsg('Start date cannot be after end date.');
            return;
        }
        setErrorMsg('');
        const computed = computePresetRange('custom', customFrom, customTo);
        onChange(computed);
        setIsOpen(false);
    };

    return (
        <div style={{ position: 'relative' }}>
            {/* Filter Trigger Button */}
            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '8px 14px',
                    borderRadius: '8px',
                    border: '1px solid var(--border-color)',
                    backgroundColor: 'var(--surface-color)',
                    color: 'var(--text-primary)',
                    fontSize: '13px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
                    transition: 'all 0.15s ease'
                }}
            >
                {isLoading ? (
                    <Loader2 size={16} className="animate-spin" style={{ color: 'var(--primary-color)' }} />
                ) : (
                    <Calendar size={16} style={{ color: 'var(--primary-color)' }} />
                )}
                <span>{dateRange.label}</span>
                <ChevronDown size={14} style={{ color: 'var(--text-secondary)' }} />
            </button>

            {/* Dropdown Card */}
            {isOpen && (
                <>
                    <div 
                        onClick={() => setIsOpen(false)}
                        style={{ position: 'fixed', inset: 0, zIndex: 998 }}
                    />
                    <div style={{
                        position: 'absolute',
                        top: 'calc(100% + 6px)',
                        right: 0,
                        width: '320px',
                        backgroundColor: 'var(--surface-color)',
                        borderRadius: '10px',
                        border: '1px solid var(--border-color)',
                        boxShadow: '0 10px 25px -5px rgba(0,0,0,0.15)',
                        padding: '12px',
                        zIndex: 999
                    }}>
                        <div style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)', padding: '4px 8px 8px' }}>
                            Select Date Range
                        </div>

                        {/* Presets List */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', marginBottom: '12px' }}>
                            {PRESET_OPTIONS.map(opt => {
                                const isCurrent = dateRange.preset === opt.id;
                                return (
                                    <button
                                        key={opt.id}
                                        type="button"
                                        onClick={() => handleSelectPreset(opt.id)}
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'space-between',
                                            padding: '8px 10px',
                                            borderRadius: '6px',
                                            border: 'none',
                                            backgroundColor: isCurrent ? 'rgba(211, 47, 47, 0.08)' : 'transparent',
                                            color: isCurrent ? 'var(--primary-color)' : 'var(--text-primary)',
                                            fontWeight: isCurrent ? 700 : 500,
                                            fontSize: '13px',
                                            cursor: 'pointer',
                                            textAlign: 'left'
                                        }}
                                    >
                                        <span>{opt.label}</span>
                                        {isCurrent && <Check size={14} />}
                                    </button>
                                );
                            })}
                        </div>

                        {/* Custom Date Inputs */}
                        <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '10px' }}>
                            <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '8px' }}>
                                Custom Range
                            </div>
                            <form onSubmit={handleApplyCustom} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                                    <div>
                                        <label style={{ fontSize: '11px', color: 'var(--text-secondary)', display: 'block', marginBottom: '2px' }}>
                                            From
                                        </label>
                                        <input
                                            type="date"
                                            value={customFrom}
                                            onChange={(e) => setCustomFrom(e.target.value)}
                                            style={{
                                                width: '100%',
                                                padding: '6px 8px',
                                                borderRadius: '6px',
                                                border: '1px solid var(--border-color)',
                                                backgroundColor: 'var(--background-color)',
                                                color: 'var(--text-primary)',
                                                fontSize: '12px'
                                            }}
                                        />
                                    </div>
                                    <div>
                                        <label style={{ fontSize: '11px', color: 'var(--text-secondary)', display: 'block', marginBottom: '2px' }}>
                                            To
                                        </label>
                                        <input
                                            type="date"
                                            value={customTo}
                                            onChange={(e) => setCustomTo(e.target.value)}
                                            style={{
                                                width: '100%',
                                                padding: '6px 8px',
                                                borderRadius: '6px',
                                                border: '1px solid var(--border-color)',
                                                backgroundColor: 'var(--background-color)',
                                                color: 'var(--text-primary)',
                                                fontSize: '12px'
                                            }}
                                        />
                                    </div>
                                </div>

                                {errorMsg && (
                                    <div style={{ fontSize: '11.5px', color: '#dc2626', marginTop: '2px' }}>
                                        {errorMsg}
                                    </div>
                                )}

                                <button
                                    type="submit"
                                    style={{
                                        marginTop: '4px',
                                        padding: '7px 12px',
                                        borderRadius: '6px',
                                        border: 'none',
                                        backgroundColor: 'var(--primary-color)',
                                        color: '#fff',
                                        fontSize: '12.5px',
                                        fontWeight: 600,
                                        cursor: 'pointer'
                                    }}
                                >
                                    Apply Custom Range
                                </button>
                            </form>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};
