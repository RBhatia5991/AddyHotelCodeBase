# Addy Hotel & Guest House Admin API Documentation & Migration Guide

Comprehensive reference for the Addy Hotel & Guest House Management System, covering the database schema, migration procedures, REST API endpoints, business logic rules, and frontend administrative interfaces.

---

## 1. System Architecture & Tech Stack

- **Backend**: Node.js, Express, TypeScript, TypeORM
- **Database**: SQLite (Development) / PostgreSQL / MySQL compatible via TypeORM parameterized queries & migrations
- **Frontend**: React 18, TypeScript, Vite, Vanilla CSS Design System (8px grid, modern glassmorphism, responsive)
- **Transactions**: Multi-table operations (e.g. creating a property along with all its initial rooms) are wrapped in atomic database transactions.

---

## 2. Database Schema & Tables

### 2.1 Table: `m_guest_house_details`
Stores hotel / guest house property information.

| Column | Type | Constraints / Defaults | Description |
|---|---|---|---|
| `id` | INTEGER | PRIMARY KEY AUTOINCREMENT | Unique property ID |
| `hotel_name` | VARCHAR(255) | NOT NULL | Property name (unique per city) |
| `property_type` | VARCHAR(50) | NOT NULL, DEFAULT 'Guest House' | 'Guest House' or 'Hotel' |
| `description` | TEXT | NULLABLE | Detailed description |
| `address_line` | VARCHAR(255) | NOT NULL | Street / locality address |
| `city` | VARCHAR(100) | NOT NULL | City location |
| `state` | VARCHAR(100) | NOT NULL | State / Province |
| `pincode` | VARCHAR(20) | NOT NULL | Postal / PIN code |
| `latitude` | DECIMAL(10,7) | NULLABLE | GPS latitude |
| `longitude` | DECIMAL(10,7) | NULLABLE | GPS longitude |
| `contact_phone` | VARCHAR(30) | NOT NULL | Contact telephone / mobile |
| `contact_email` | VARCHAR(150) | NOT NULL | Contact email address |
| `check_in_time` | VARCHAR(20) | DEFAULT '12:00 PM' | Standard check-in time |
| `check_out_time`| VARCHAR(20) | DEFAULT '11:00 AM' | Standard check-out time |
| `has_ac` | BOOLEAN | DEFAULT 0 | Air conditioning available |
| `has_parking` | BOOLEAN | DEFAULT 0 | On-site parking available |
| `has_wifi` | BOOLEAN | DEFAULT 0 | High-speed Wi-Fi available |
| `has_breakfast`| BOOLEAN | DEFAULT 0 | Complimentary or paid breakfast |
| `has_power_backup` | BOOLEAN | DEFAULT 0 | Power backup / generator |
| `has_geyser` | BOOLEAN | DEFAULT 0 | Hot water / geyser available |
| `has_tv` | BOOLEAN | DEFAULT 0 | Television installed |
| `has_lift` | BOOLEAN | DEFAULT 0 | Elevator / lift access |
| `other_amenities` | TEXT | NULLABLE | JSON or comma-separated additional amenities |
| `status` | VARCHAR(50) | DEFAULT 'Active' | 'Active', 'Inactive', 'Under Maintenance' |
| `cover_image_url` | TEXT | NULLABLE | URL of property hero image |
| `created_by` | INTEGER | NULLABLE | Foreign Key to user/admin |
| `created_at` | DATETIME | DEFAULT CURRENT_TIMESTAMP | Timestamp of creation |
| `updated_at` | DATETIME | DEFAULT CURRENT_TIMESTAMP | Timestamp of last modification |

**Indexes & Constraints**:
- `idx_guest_house_city_name`: Unique composite index on `(hotel_name, city)`.
- `idx_guest_house_status`: Index on `status`.

---

### 2.2 Table: `room` (Altered)
Stores individual room inventory linked to a guest house / hotel.

| Column | Type | Constraints / Defaults | Description |
|---|---|---|---|
| `id` | INTEGER | PRIMARY KEY AUTOINCREMENT | Room ID |
| `guest_house_id` | INTEGER | FK -> `m_guest_house_details.id` ON DELETE CASCADE | Associated property |
| `room_number` | VARCHAR(50) | NOT NULL | Room number (e.g. "101", "204") |
| `room_category` | VARCHAR(50) | DEFAULT 'Standard' | 'Single', 'Double', 'Deluxe', 'Suite', 'Family', 'Dormitory' |
| `capacity` | INTEGER | NOT NULL DEFAULT 2 | Total guest capacity (adults + children) |
| `price_per_night`| DECIMAL(10,2)| NOT NULL DEFAULT 1200.00 | Nightly room rate |
| `has_ac` | BOOLEAN | DEFAULT 1 | Whether room has dedicated AC |
| `bed_type` | VARCHAR(50) | DEFAULT 'Queen Bed' | 'Single Bed', 'Queen Bed', 'King Bed', 'Twin Beds', etc. |
| `floor` | VARCHAR(20) | DEFAULT '1' | Floor designation |
| `room_size` | VARCHAR(50) | NULLABLE | Room dimensions (e.g. "250 sq ft") |
| `room_status` | VARCHAR(50) | DEFAULT 'Available' | 'Available', 'Occupied', 'Maintenance', 'Cleaning', 'Blocked' |
| `description` | TEXT | NULLABLE | Room description / notes |
| `created_at` | DATETIME | DEFAULT CURRENT_TIMESTAMP | Created timestamp |
| `updated_at` | DATETIME | DEFAULT CURRENT_TIMESTAMP | Updated timestamp |

**Indexes & Constraints**:
- `idx_room_guest_house_room_num`: Unique composite index on `(guest_house_id, room_number)`.
- `idx_room_category`: Index on `room_category`.
- `idx_room_status`: Index on `room_status`.

---

### 2.3 Table: `booking` (Altered)
Stores reservation details with manual payment tracking.

| Column | Type | Constraints / Defaults | Description |
|---|---|---|---|
| `id` | INTEGER | PRIMARY KEY AUTOINCREMENT | Booking ID |
| `booking_number` | VARCHAR(100) | NOT NULL UNIQUE | Reference code (e.g. "BKG-104-1001") |
| `guest_house_id` | INTEGER | FK -> `m_guest_house_details.id` | Booked property |
| `room_id` | INTEGER | FK -> `room.id` | Booked room |
| `guest_name` | VARCHAR(150) | NOT NULL | Guest full name |
| `guest_phone` | VARCHAR(30) | NOT NULL | Contact phone number |
| `guest_email` | VARCHAR(150) | NULLABLE | Contact email |
| `check_in_date` | DATE | NOT NULL | Scheduled check-in date |
| `check_out_date`| DATE | NOT NULL | Scheduled check-out date |
| `total_amount` | DECIMAL(10,2)| NOT NULL | Total reservation price |
| `status` | VARCHAR(50) | DEFAULT 'Pending' | 'Confirmed', 'CheckedIn', 'CheckedOut', 'Cancelled', 'Pending' |
| `payment_status`| VARCHAR(50) | NOT NULL DEFAULT 'Pending' | 'Pending', 'Paid' |
| `paid_at` | DATETIME | NULLABLE | Timestamp when payment was marked done |
| `payment_marked_by` | VARCHAR(150) | NULLABLE | Admin identifier who confirmed payment |
| `payment_mode` | VARCHAR(50) | NULLABLE | 'Cash', 'UPI', 'Card', 'Bank Transfer' |
| `created_at` | DATETIME | DEFAULT CURRENT_TIMESTAMP | Reservation creation date |
| `updated_at` | DATETIME | DEFAULT CURRENT_TIMESTAMP | Last modification date |

---

### 2.4 Table: `audit_log`
Tracks changes made to properties, rooms, and payments for compliance.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | INTEGER | PRIMARY KEY AUTOINCREMENT | Audit entry ID |
| `entity` | VARCHAR(50) | NOT NULL | Target table/model ('guest_house', 'room', 'booking') |
| `entity_id` | VARCHAR(50) | NOT NULL | Primary key of modified entity |
| `old_value` | TEXT | NULLABLE | Serialized JSON of previous state |
| `new_value` | TEXT | NULLABLE | Serialized JSON of updated state |
| `changed_by` | VARCHAR(150) | DEFAULT 'admin' | User/admin who performed the change |
| `changed_at` | DATETIME | DEFAULT CURRENT_TIMESTAMP | Modification timestamp |

---

## 3. Migration & Rollback Guide

### 3.1 DDL Scripts
- **Up Migration**: Located at `backend/src/scripts/schema_up.sql`
  - Creates `m_guest_house_details` and `audit_log`.
  - Alters `room` table to include `guest_house_id`, `room_category`, `capacity`, `price_per_night`, `has_ac`, `bed_type`, `floor`, `room_size`, `room_status`.
  - Alters `booking` table to include `payment_status`, `paid_at`, `payment_marked_by`, `payment_mode`.
  - Adds unique and performance indexes.
  - Safely backfills existing records.
- **Rollback Script**: Located at `backend/src/scripts/schema_down.sql`
  - Reverts table columns and drops added tables and indexes cleanly.

### 3.2 Running Migrations via TypeORM
```bash
cd backend
npm run build
# Runs TypeORM migration 1793700000000-CreateGuestHouseAndAlterRoomBooking
npx typeorm migration:run -d src/data-source.ts
```

### 3.3 Seeding Demo Data
To populate 3 complete hotels with 8–10 categorized rooms each and sample bookings with Pending and Paid statuses:
```bash
cd backend
npx ts-node src/seeds/seedHotelsAndRooms.ts
```

---

## 4. REST API Specification

### Common Response Schema
All API responses follow a consistent envelope:
```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": { ... }
}
```
Error responses:
```json
{
  "success": false,
  "message": "Descriptive error message",
  "errors": [ ... ]
}
```

Standard HTTP Status Codes used:
- `200 OK`: Successful read or update.
- `201 Created`: Resource successfully created.
- `400 Bad Request`: Missing parameters or malformed input.
- `404 Not Found`: Target entity does not exist.
- `409 Conflict`: Duplicate hotel name in the same city or duplicate room number.
- `422 Unprocessable Entity`: Business logic rejection (e.g. booking an Inactive/Under Maintenance hotel, or marking an already Paid booking).

---

### 4.1 Guest Houses & Hotels Endpoints

#### 1. List Properties
- **Method**: `GET`
- **Route**: `/api/guest-houses`
- **Query Parameters**:
  - `search` *(string, optional)*: Filter by property name, city, state, or address.
  - `status` *(string, optional)*: Filter by `Active`, `Inactive`, `Under Maintenance`.
  - `page` *(number, default: 1)*: Pagination page.
  - `limit` *(number, default: 20)*: Page size.
- **Sample Request**:
  ```http
  GET /api/guest-houses?search=Mathura&status=Active HTTP/1.1
  ```
- **Sample Response (200 OK)**:
  ```json
  {
    "success": true,
    "message": "Properties fetched successfully",
    "data": {
      "items": [
        {
          "id": 2,
          "hotel_name": "Mathura Heritage Haveli",
          "property_type": "Hotel",
          "city": "Mathura",
          "state": "Uttar Pradesh",
          "status": "Active",
          "total_rooms": 9,
          "available_rooms": 8,
          "occupied_rooms": 1,
          "contact_phone": "+91 98765 43211"
        }
      ],
      "pagination": {
        "page": 1,
        "limit": 20,
        "total": 1,
        "totalPages": 1
      }
    }
  }
  ```

---

#### 2. Get Property Details (With Rooms Grouped by Category)
- **Method**: `GET`
- **Route**: `/api/guest-houses/:id`
- **Sample Request**:
  ```http
  GET /api/guest-houses/1 HTTP/1.1
  ```
- **Sample Response (200 OK)**:
  ```json
  {
    "success": true,
    "message": "Property retrieved successfully",
    "data": {
      "property": {
        "id": 1,
        "hotel_name": "Maa Bandi Guest House - Gokul",
        "property_type": "Guest House",
        "description": "Peaceful riverside stay near Gokul Dham",
        "address_line": "Near Raman Reti, Bandi Anandi Marg",
        "city": "Gokul / Mathura",
        "state": "Uttar Pradesh",
        "pincode": "281303",
        "contact_phone": "+91 98765 43210",
        "contact_email": "gokul@addyhotel.com",
        "check_in_time": "12:00 PM",
        "check_out_time": "11:00 AM",
        "has_ac": true,
        "has_wifi": true,
        "has_parking": true,
        "has_breakfast": true,
        "has_power_backup": true,
        "has_geyser": true,
        "has_tv": true,
        "has_lift": false,
        "status": "Active"
      },
      "roomCategories": [
        {
          "category": "Deluxe",
          "totalRooms": 2,
          "availableRooms": 1,
          "occupiedRooms": 1,
          "rooms": [
            {
              "id": 1,
              "room_number": "101",
              "room_category": "Deluxe",
              "capacity": 2,
              "price_per_night": 1500,
              "room_status": "Available",
              "floor": "1"
            }
          ]
        },
        {
          "category": "Double",
          "totalRooms": 3,
          "availableRooms": 3,
          "occupiedRooms": 0,
          "rooms": [ ... ]
        }
      ]
    }
  }
  ```

---

#### 3. Create Property with Multi-Room Inventory (Atomic Transaction)
- **Method**: `POST`
- **Route**: `/api/guest-houses`
- **Body**:
  ```json
  {
    "hotel_name": "Vrindavan Govind Palace",
    "property_type": "Guest House",
    "description": "Tranquil retreat close to Bankey Bihari Temple",
    "address_line": "Parikrama Marg, Raman Reti",
    "city": "Vrindavan",
    "state": "Uttar Pradesh",
    "pincode": "281121",
    "contact_phone": "+91 98111 22334",
    "contact_email": "govindpalace@addyhotel.com",
    "check_in_time": "12:00 PM",
    "check_out_time": "11:00 AM",
    "has_ac": true,
    "has_wifi": true,
    "has_parking": true,
    "has_breakfast": true,
    "has_power_backup": true,
    "has_geyser": true,
    "has_tv": true,
    "has_lift": true,
    "cover_image_url": "https://images.unsplash.com/photo-1566073771259-6a8506099945",
    "rooms": [
      {
        "room_number": "101",
        "room_category": "Deluxe",
        "capacity": 2,
        "price_per_night": 1800,
        "floor": "1",
        "room_status": "Available",
        "has_ac": true
      },
      {
        "room_number": "102",
        "room_category": "Family",
        "capacity": 4,
        "price_per_night": 2800,
        "floor": "1",
        "room_status": "Available",
        "has_ac": true
      }
    ]
  }
  ```
- **Validation**:
  - `hotel_name`, `address_line`, `city`, `state`, `pincode`, `contact_phone`, `contact_email` are required.
  - Unique composite `(hotel_name, city)`: returns `409 Conflict` if existing.
  - Duplicate room numbers within the request are rejected.
  - Multi-table write is atomic: if any room creation fails, the entire property creation is rolled back.
- **Sample Response (201 Created)**:
  ```json
  {
    "success": true,
    "message": "Property and 2 rooms successfully created",
    "data": {
      "id": 4,
      "hotel_name": "Vrindavan Govind Palace",
      "city": "Vrindavan",
      "rooms_count": 2
    }
  }
  ```

---

#### 4. Update Full Property Details
- **Method**: `PUT`
- **Route**: `/api/guest-houses/:id`
- **Body**: Partial or complete property fields.
- **Audit**: Writes before/after snapshot to `audit_log`.
- **Sample Response (200 OK)**:
  ```json
  {
    "success": true,
    "message": "Property updated successfully",
    "data": { "id": 1, "hotel_name": "Maa Bandi Guest House - Gokul", ... }
  }
  ```

---

#### 5. Quick Toggle Amenities
- **Method**: `PATCH`
- **Route**: `/api/guest-houses/:id/amenities`
- **Body**:
  ```json
  {
    "has_ac": true,
    "has_wifi": true,
    "has_parking": false,
    "has_breakfast": true,
    "has_power_backup": true,
    "has_geyser": true,
    "has_tv": false,
    "has_lift": false
  }
  ```
- **Sample Response (200 OK)**:
  ```json
  {
    "success": true,
    "message": "Amenities updated successfully",
    "data": { "id": 1, "has_parking": false, ... }
  }
  ```

---

#### 6. Quick Toggle Property Status
- **Method**: `PATCH`
- **Route**: `/api/guest-houses/:id/status`
- **Body**:
  ```json
  {
    "status": "Under Maintenance"
  }
  ```
- **Valid Statuses**: `'Active'`, `'Inactive'`, `'Under Maintenance'`.
- **Sample Response (200 OK)**:
  ```json
  {
    "success": true,
    "message": "Property status updated to 'Under Maintenance'",
    "data": { "id": 1, "status": "Under Maintenance" }
  }
  ```

---

#### 7. Delete Property (Atomic Transaction & Audit Log)
- **Method**: `DELETE`
- **Route**: `/api/guest-houses/:id`
- **Description**: Deletes property, its associated rooms, and any linked bookings cleanly in a database transaction, and records the deletion in `audit_log`.
- **Sample Request**:
  ```http
  DELETE /api/guest-houses/4 HTTP/1.1
  ```
- **Sample Response (200 OK)**:
  ```json
  {
    "success": true,
    "message": "Property \"test\" and its 2 room(s) have been deleted successfully.",
    "data": {
      "id": 4,
      "hotel_name": "test"
    }
  }
  ```

---

### 4.2 Room Management Endpoints

#### 1. Change Room Status
- **Method**: `PATCH`
- **Route**: `/api/rooms/:id/status` (or `/api/guest-houses/:propertyId/rooms/:id/status`)
- **Body**:
  ```json
  {
    "room_status": "Maintenance"
  }
  ```
- **Valid Values**: `'Available'`, `'Occupied'`, `'Maintenance'`, `'Cleaning'`, `'Blocked'`.
- **Sample Response (200 OK)**:
  ```json
  {
    "success": true,
    "message": "Room status updated to 'Maintenance'",
    "data": { "id": 101, "room_status": "Maintenance" }
  }
  ```

#### 2. Property Rooms CRUD
- `GET /api/guest-houses/:id/rooms`
- `POST /api/guest-houses/:id/rooms`
- `PUT /api/guest-houses/:id/rooms/:roomId`
- `DELETE /api/guest-houses/:id/rooms/:roomId`

---

### 4.3 Manual Booking & Payment Status Endpoints

#### 1. Create Booking (Enforces Pending Payment Status)
- **Method**: `POST`
- **Route**: `/api/bookings`
- **Body**:
  ```json
  {
    "guest_house_id": 1,
    "room_id": 1,
    "guest_name": "Ramesh Kumar Sharma",
    "guest_phone": "+91 98765 11223",
    "guest_email": "ramesh@example.com",
    "check_in_date": "2026-11-15",
    "check_out_date": "2026-11-17",
    "total_amount": 3000
  }
  ```
- **Enforcement Rules**:
  - If target property status is `Inactive` or `Under Maintenance`, returns `422 Unprocessable Entity`:
    `"Property '...' is currently under maintenance and cannot accept new reservations."`
  - Any client-submitted `payment_status` is strictly **ignored**; newly created bookings are **always** saved with `payment_status = 'Pending'`.
- **Sample Response (201 Created)**:
  ```json
  {
    "success": true,
    "message": "Booking created successfully",
    "data": {
      "id": 15,
      "booking_number": "BKG-101-1004",
      "payment_status": "Pending",
      "status": "Confirmed"
    }
  }
  ```

---

#### 2. Confirm Payment Done
- **Method**: `PATCH`
- **Route**: `/api/bookings/:id/payment`
- **Body**:
  ```json
  {
    "payment_mode": "UPI",
    "reference_number": "UPI/20261107/88392",
    "payment_marked_by": "Super Admin"
  }
  ```
- **Valid Payment Modes**: `'Cash'`, `'UPI'`, `'Card'`, `'Bank Transfer'`.
- **Business Logic Enforcements**:
  - If booking is already `Paid`, request is rejected with `422 Unprocessable Entity` unless an authorized Super Admin override is supplied.
  - If booking is `Cancelled`, payment cannot be recorded (`422 Unprocessable Entity`).
  - Sets `payment_status = 'Paid'`, `paid_at = NOW()`, `payment_marked_by = user`, `payment_mode = mode`.
  - Records an entry in `audit_log`.
- **Sample Response (200 OK)**:
  ```json
  {
    "success": true,
    "message": "Payment confirmed and marked as Paid",
    "data": {
      "id": 15,
      "booking_number": "BKG-101-1004",
      "payment_status": "Paid",
      "paid_at": "2026-11-07T11:45:00.000Z",
      "payment_marked_by": "Super Admin",
      "payment_mode": "UPI"
    }
  }
  ```

---

#### 3. Admin Overview Dashboard Analytics
- **Method**: `GET`
- **Route**: `/api/admin/overview`
- **Sample Response (200 OK)**:
  ```json
  {
    "success": true,
    "data": {
      "totalProperties": 3,
      "totalRooms": 27,
      "availableRooms": 24,
      "occupiedRooms": 3,
      "maintenanceRooms": 0,
      "cleaningRooms": 0,
      "blockedRooms": 0,
      "totalBookings": 6,
      "pendingPaymentsAmount": 16800,
      "pendingBookingsCount": 4,
      "totalRevenue": 7400
    }
  }
  ```

---

## 5. Frontend Admin Interface Features

The Admin Dashboard maintains the 5 primary sidebar sections:

1. **Dashboard (`DashboardView.tsx`)**:
   - Dynamic top metric cards: Total Rooms, Available, Occupied, Maintenance, and an **Amber Pending Payments Card** showing the live pending balance (₹) and count.
   - Quick Filter Bar with "Pending Payments Only" toggle.
   - Polished Reservations Table with sticky header, zebra stripes, and custom status pills:
     - **Amber Pending Pill**: Shows "Pending" with an interactive **"Payment Done"** button.
     - **Green Paid Pill**: Displays payment mode and formatted date (e.g., `Paid (UPI • 07 Nov)`).
   - Interactive **Payment Confirmation Modal**: Allows selecting payment mode (Cash, UPI, Card, Bank Transfer) and recording reference IDs.

2. **Add Guest House / Hotel (`AddPropertyView.tsx`)**:
   - Structured Section Cards: Basic Info, Location, Amenities, and Initial Room Inventory.
   - Full room category options: `Single`, `Double`, `Deluxe`, `Suite`, `Family`, `Dormitory`.
   - Frontend and backend validation preventing duplicate hotel names in the same city.
   - Dispatches an atomic multi-room creation request to `/api/guest-houses`.
   - On success, triggers a toast notification and navigates to the Property List tab.

3. **Edit Guest House / Hotel (`EditPropertyView.tsx`)**:
   - Select and pre-fill any existing hotel from the database.
   - **Quick Status Toggle Pills**: One-click toggling between `Active`, `Under Maintenance`, and `Inactive`.
   - **Quick Amenity Toggle Chips**: Direct real-time toggle for Wi-Fi, AC, Parking, Lift, etc.
   - **Categorized Room Gallery**: Displays rooms grouped by category (e.g. `Deluxe (4 rooms)`, `Suite (2 rooms)`) with room status badges, floor badges, and quick status dropdowns.

4. **Change Room Status (`ChangeRoomStatusView.tsx`)**:
   - Real-time room status matrix with live database updates.
   - Filter by property and room category.

5. **Add Sub-Admins (`AddSubAdminsView.tsx`)**:
   - Role-based sub-administrator management.

---

## 6. Seed Data Summary

The seed script (`backend/src/seeds/seedHotelsAndRooms.ts`) provides a realistic initial dataset:

| Hotel Name | City | Rooms Count | Categories | Sample Bookings |
|---|---|---|---|---|
| **Maa Bandi Guest House - Gokul** | Gokul / Mathura | 8 Rooms | Deluxe, Double, Single, Family | 2 bookings (1 Pending, 1 Paid) |
| **Mathura Heritage Haveli** | Mathura | 9 Rooms | Suite, Deluxe, Double, Dormitory | 2 bookings (1 Pending, 1 Paid) |
| **Vrindavan Riverside Inn** | Vrindavan | 10 Rooms | Suite, Deluxe, Double, Single, Family | 2 bookings (2 Pending) |

All 27 rooms are categorized and linked to their respective property IDs via foreign keys.
