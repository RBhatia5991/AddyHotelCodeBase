// Single source of truth for brand identity. Change here to rebrand the whole site.
export const BRAND = {
    name: 'MBAM Sheetla Mata Guest House',
    legalName: 'MBAM Sheetla Mata Guest House',
    tagline: 'Gokul · Mathura · Vrindavan',
    phone: '+91 98765 43210',
    phoneHref: 'tel:+919876543210',
    email: 'stay@maabandiguesthouse.com',
    address: 'Main Parikrama Marg, Near Gokul Temple, Gokul, Mathura - 281303',
    mapUrl: 'https://maps.google.com/?q=Gokul+Mathura',
    announcement: 'Free breakfast when you book 3 months before check-in',
    poweredBy: 'Powered by MBAM Sheetla Mata Hospitality',
    social: {
        instagram: 'https://instagram.com/',
        facebook: 'https://facebook.com/',
        whatsapp: 'https://wa.me/919876543210'
    },
    manager: {
        name: 'Rajesh Sharma',
        title: 'Guest House Manager',
        photo: '/images/guest_house/img_8486.jpg',
        phone: '+91 98765 43210',
        phoneHref: 'tel:+919876543210',
        whatsapp: 'https://wa.me/919876543210',
        email: 'manager@maabandiguesthouse.com',
        hours: 'Available daily · 7:00 AM – 10:00 PM (24/7 front desk)',
        office: 'Main Parikrama Marg, Near Gokul Temple, Gokul, Mathura - 281303',
        note: 'Reach out directly for family stays, group hall bookings, early check-in requests, or temple transport across Gokul, Mathura and Vrindavan.'
    }
};

// Dev-only helpers (demo credentials etc.) are shown only in `vite dev`.
export const SHOW_DEV_TOOLS = import.meta.env.DEV;
