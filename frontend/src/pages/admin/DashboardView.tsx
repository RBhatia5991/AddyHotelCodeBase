import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { RefreshCw, AlertCircle } from 'lucide-react';
import { useAdminData } from '../../context/AdminDataContext';
import { PropertySelector } from '../../components/dashboard/PropertySelector';
import { DateRangeFilter, computePresetRange, type DateRange } from '../../components/dashboard/DateRangeFilter';
import { SummaryCards } from '../../components/dashboard/SummaryCards';
import { RoomStatusPie } from '../../components/dashboard/RoomStatusPie';
import { PaymentStatusPie } from '../../components/dashboard/PaymentStatusPie';
import { PropertiesBreakdownTable } from '../../components/dashboard/PropertiesBreakdownTable';
import { BookingsTable } from '../../components/dashboard/BookingsTable';
import { BookingDetailsModal } from './BookingDetailsModal';
import { PaymentConfirmationModal } from './PaymentConfirmationModal';
import { 
    DashboardService, 
    type DashboardSummaryData, 
    type RoomStatusChartData, 
    type PaymentStatusChartData, 
    type PropertyBreakdownItem,
    type BookingsResponse 
} from '../../services/dashboardService';

export const DashboardView: React.FC = () => {
    const { properties, currentAdmin, showToast } = useAdminData();
    const [searchParams, setSearchParams] = useSearchParams();

    const isSuperAdmin = currentAdmin.role === 'super_admin';
    const assignedIds = currentAdmin.assignedPropertyIds || [];

    // Initialize selected property: Super Admin defaults to 'all', Sub-Admin defaults to their first assigned property
    const initialProp = searchParams.get('prop') || (isSuperAdmin ? 'all' : (assignedIds[0] ? String(assignedIds[0]) : 'all'));
    const [selectedPropertyId, setSelectedPropertyId] = useState<string>(initialProp);

    // Initialize date range: Default to 'this_month'
    const initialFrom = searchParams.get('from');
    const initialTo = searchParams.get('to');
    const [dateRange, setDateRange] = useState<DateRange>(() => {
        if (initialFrom && initialTo) {
            return {
                from: initialFrom,
                to: initialTo,
                preset: 'custom',
                label: `${initialFrom} - ${initialTo}`
            };
        }
        return computePresetRange('this_month');
    });

    // Dashboard State
    const [summary, setSummary] = useState<DashboardSummaryData | null>(null);
    const [roomStatusData, setRoomStatusData] = useState<RoomStatusChartData | null>(null);
    const [paymentStatusData, setPaymentStatusData] = useState<PaymentStatusChartData | null>(null);
    const [propertiesBreakdown, setPropertiesBreakdown] = useState<PropertyBreakdownItem[]>([]);
    const [bookingsResponse, setBookingsResponse] = useState<BookingsResponse>({
        success: true,
        count: 0,
        total: 0,
        page: 1,
        size: 10,
        totalPages: 1,
        data: []
    });

    // Loading & Export state
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [isExporting, setIsExporting] = useState<boolean>(false);
    const [errorMessage, setErrorMessage] = useState<string>('');

    // Table Filters & Pagination state
    const [tableSearch, setTableSearch] = useState<string>('');
    const [paymentFilter, setPaymentFilter] = useState<string>('all');
    const [bookingStatusFilter, setBookingStatusFilter] = useState<string>('all');
    const [tablePropertyFilter, setTablePropertyFilter] = useState<string>('all');
    const [currentPage, setCurrentPage] = useState<number>(1);
    const [pageSize, setPageSize] = useState<number>(10);
    const [sortBy, setSortBy] = useState<string>('createdAt');
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

    // Modals
    const [viewingBooking, setViewingBooking] = useState<any | null>(null);
    const [paymentBooking, setPaymentBooking] = useState<any | null>(null);

    // Sync state with URL params
    const updateUrlParams = useCallback((prop: string, range: DateRange) => {
        const nextParams = new URLSearchParams(searchParams);
        nextParams.set('tab', 'dashboard');
        nextParams.set('prop', prop);
        nextParams.set('from', range.from);
        nextParams.set('to', range.to);
        setSearchParams(nextParams, { replace: true });
    }, [searchParams, setSearchParams]);

    // Fetch all dashboard data from backend API
    const loadDashboardData = useCallback(async (silent = false) => {
        if (!silent) setIsLoading(true);
        setErrorMessage('');

        const propParam = selectedPropertyId !== 'all' ? selectedPropertyId.replace(/^prop-/, '') : undefined;
        const fromParam = dateRange.from;
        const toParam = dateRange.to;

        try {
            // Concurrent API calls
            const [sumRes, roomRes, payRes] = await Promise.all([
                DashboardService.getSummary({ propertyId: propParam, from: fromParam, to: toParam }),
                DashboardService.getRoomStatus({ propertyId: propParam, from: fromParam, to: toParam }),
                DashboardService.getPaymentStatus({ propertyId: propParam, from: fromParam, to: toParam })
            ]);

            setSummary(sumRes);
            setRoomStatusData(roomRes);
            setPaymentStatusData(payRes);

            // Fetch property breakdown if Super Admin and "All Properties" is selected
            if (isSuperAdmin && selectedPropertyId === 'all') {
                try {
                    const breakdownRes = await DashboardService.getPropertiesBreakdown({ from: fromParam, to: toParam });
                    setPropertiesBreakdown(breakdownRes);
                } catch (bErr) {
                    console.warn("Could not load properties breakdown:", bErr);
                }
            } else {
                setPropertiesBreakdown([]);
            }
        } catch (err: any) {
            console.error("Dashboard data load error:", err);
            const msg = err.response?.data?.message || err.message || "Failed to load dashboard metrics.";
            setErrorMessage(msg);
        } finally {
            setIsLoading(false);
        }
    }, [selectedPropertyId, dateRange, isSuperAdmin]);

    // Fetch paginated bookings table data
    const loadBookingsTable = useCallback(async () => {
        const rawP = selectedPropertyId !== 'all' ? selectedPropertyId : (tablePropertyFilter !== 'all' ? tablePropertyFilter : undefined);
        const propParam = rawP ? rawP.replace(/^prop-/, '') : undefined;
        try {
            const res = await DashboardService.getBookings({
                propertyId: propParam,
                from: dateRange.from,
                to: dateRange.to,
                paymentStatus: paymentFilter,
                bookingStatus: bookingStatusFilter,
                search: tableSearch,
                page: currentPage,
                size: pageSize,
                sortBy,
                sortOrder
            });
            setBookingsResponse(res);
        } catch (err: any) {
            console.warn("Could not load bookings table:", err);
        }
    }, [selectedPropertyId, tablePropertyFilter, dateRange, paymentFilter, bookingStatusFilter, tableSearch, currentPage, pageSize, sortBy, sortOrder]);

    // Trigger loads on parameter changes
    useEffect(() => {
        loadDashboardData();
    }, [loadDashboardData]);

    useEffect(() => {
        loadBookingsTable();
    }, [loadBookingsTable]);

    // Handlers
    const handlePropertyChange = (newPropId: string) => {
        setSelectedPropertyId(newPropId);
        setCurrentPage(1);
        updateUrlParams(newPropId, dateRange);
    };

    const handleDateRangeChange = (newRange: DateRange) => {
        setDateRange(newRange);
        setCurrentPage(1);
        updateUrlParams(selectedPropertyId, newRange);
    };

    const handleSortChange = (field: string) => {
        if (sortBy === field) {
            setSortOrder(prev => (prev === 'asc' ? 'desc' : 'asc'));
        } else {
            setSortBy(field);
            setSortOrder('asc');
        }
        setCurrentPage(1);
    };

    const handleExportCsv = async () => {
        setIsExporting(true);
        try {
            const propParam = selectedPropertyId !== 'all' ? selectedPropertyId : (tablePropertyFilter !== 'all' ? tablePropertyFilter : undefined);
            await DashboardService.exportBookingsCsv({
                propertyId: propParam,
                from: dateRange.from,
                to: dateRange.to,
                paymentStatus: paymentFilter,
                bookingStatus: bookingStatusFilter,
                search: tableSearch
            });
            showToast("Bookings CSV exported successfully!", "success");
        } catch (err: any) {
            console.error("CSV Export error:", err);
            showToast("Failed to export bookings CSV.", "error");
        } finally {
            setIsExporting(false);
        }
    };

    const handleConfirmPaymentDone = async (bookingId: string | number, paymentMode: string) => {
        try {
            await DashboardService.markPaymentDone(bookingId, paymentMode);
            showToast(`Payment marked as DONE via ${paymentMode}!`, "success");
            // Refresh data
            loadDashboardData(true);
            loadBookingsTable();
        } catch (err: any) {
            console.error("Payment confirmation error:", err);
            showToast(err.response?.data?.message || "Failed to update payment status.", "error");
        }
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
            {/* TOP BAR CONTROLS: Property Selector (Left) & Date Range Filter (Right) */}
            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '14px',
                padding: '14px 18px',
                borderRadius: '12px',
                backgroundColor: 'var(--surface-color)',
                border: '1px solid var(--border-color)',
                boxShadow: '0 1px 3px rgba(0,0,0,0.04)'
            }}>
                {/* Left: Property Selector */}
                <PropertySelector
                    properties={properties}
                    selectedPropertyId={selectedPropertyId}
                    onSelectProperty={handlePropertyChange}
                    currentAdmin={currentAdmin}
                />

                {/* Right: Date Range Filter & Refresh Button */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <DateRangeFilter
                        dateRange={dateRange}
                        onChange={handleDateRangeChange}
                        isLoading={isLoading}
                    />

                    <button
                        type="button"
                        onClick={() => {
                            loadDashboardData();
                            loadBookingsTable();
                            showToast("Dashboard metrics refreshed!", "info");
                        }}
                        title="Refresh metrics from database"
                        style={{
                            padding: '8px 12px',
                            borderRadius: '8px',
                            border: '1px solid var(--border-color)',
                            backgroundColor: 'var(--background-color)',
                            color: 'var(--text-secondary)',
                            fontSize: '12.5px',
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px'
                        }}
                    >
                        <RefreshCw size={14} className={isLoading ? "animate-spin" : ""} />
                        <span>Refresh</span>
                    </button>
                </div>
            </div>

            {/* Error Message Alert (if 403 or server error) */}
            {errorMessage && (
                <div style={{
                    padding: '14px 18px',
                    borderRadius: '8px',
                    backgroundColor: '#fee2e2',
                    border: '1px solid #f87171',
                    color: '#b91c1c',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    fontSize: '13.5px'
                }}>
                    <AlertCircle size={20} />
                    <span>{errorMessage}</span>
                </div>
            )}

            {/* 1. SUMMARY CARDS */}
            <SummaryCards summary={summary} isLoading={isLoading} />

            {/* 2. PROPERTY-WISE BREAKDOWN TABLE (Only visible to Super Admin when "All Properties" is selected) */}
            {isSuperAdmin && selectedPropertyId === 'all' && (
                <PropertiesBreakdownTable
                    breakdown={propertiesBreakdown}
                    onSelectProperty={handlePropertyChange}
                    isLoading={isLoading}
                />
            )}

            {/* 3. TWO DONUT CHARTS SIDE BY SIDE */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))',
                gap: '20px'
            }}>
                {/* Chart 1: Room Status Pie */}
                <RoomStatusPie data={roomStatusData} isLoading={isLoading} />

                {/* Chart 2: Payment Status Pie */}
                <PaymentStatusPie data={paymentStatusData} isLoading={isLoading} />
            </div>

            {/* 4. BOOKINGS DETAILS TABLE */}
            <BookingsTable
                bookings={bookingsResponse.data}
                totalBookings={bookingsResponse.total}
                currentPage={bookingsResponse.page}
                totalPages={bookingsResponse.totalPages}
                pageSize={pageSize}
                onPageChange={(p) => setCurrentPage(p)}
                onPageSizeChange={(s) => {
                    setPageSize(s);
                    setCurrentPage(1);
                }}
                searchQuery={tableSearch}
                onSearchChange={(q) => {
                    setTableSearch(q);
                    setCurrentPage(1);
                }}
                paymentStatusFilter={paymentFilter}
                onPaymentStatusFilterChange={(s) => {
                    setPaymentFilter(s);
                    setCurrentPage(1);
                }}
                bookingStatusFilter={bookingStatusFilter}
                onBookingStatusFilterChange={(b) => {
                    setBookingStatusFilter(b);
                    setCurrentPage(1);
                }}
                propertyFilter={tablePropertyFilter}
                onPropertyFilterChange={(p) => {
                    setTablePropertyFilter(p);
                    setCurrentPage(1);
                }}
                sortBy={sortBy}
                sortOrder={sortOrder}
                onSortChange={handleSortChange}
                onExportCsv={handleExportCsv}
                onViewBooking={(b) => setViewingBooking(b)}
                onMarkPaymentDone={(b) => setPaymentBooking(b)}
                currentAdmin={currentAdmin}
                properties={properties}
                isExporting={isExporting}
                isLoading={isLoading}
            />

            {/* VIEW BOOKING DETAILS MODAL */}
            {viewingBooking && (
                <BookingDetailsModal
                    booking={viewingBooking}
                    onClose={() => setViewingBooking(null)}
                    onOpenPayment={() => {
                        setPaymentBooking(viewingBooking);
                        setViewingBooking(null);
                    }}
                />
            )}

            {/* PAYMENT CONFIRMATION MODAL */}
            {paymentBooking && (
                <PaymentConfirmationModal
                    booking={paymentBooking}
                    onClose={() => setPaymentBooking(null)}
                    onConfirm={handleConfirmPaymentDone}
                />
            )}
        </div>
    );
};
