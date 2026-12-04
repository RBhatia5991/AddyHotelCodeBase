export type Language = 'en' | 'hi' | 'mr' | 'gu' | 'he';

export const LANGUAGES: Array<{ code: Language; label: string; native: string }> = [
    { code: 'en', label: 'English', native: 'English' },
    { code: 'hi', label: 'Hindi', native: 'हिन्दी' },
    { code: 'mr', label: 'Marathi', native: 'मराठी' },
    { code: 'gu', label: 'Gujarati', native: 'ગુજરાતી' },
    { code: 'he', label: 'Hebrew', native: 'עברית' }
];

export interface TranslationDict {
    brand: {
        name: string;
        tagline: string;
        announcement: string;
        footerSummary: string;
        poweredBy: string;
        allRights: string;
    };
    nav: {
        home: string;
        ourProperties: string;
        rooms: string;
        contact: string;
        myBookings: string;
        admin: string;
        login: string;
        logout: string;
        bookNow: string;
        call: string;
        language: string;
    };
    search: {
        location: string;
        allLocations: string;
        gokul: string;
        mathura: string;
        vrindavan: string;
        checkIn: string;
        checkOut: string;
        guests: string;
        guestSingular: string;
        guestPlural: string;
        roomType: string;
        anyCategory: string;
        acRoom: string;
        nonAcRoom: string;
        hallDorm: string;
        checkAvailability: string;
    };
    home: {
        heroEyebrow: string;
        heroTitle: string;
        heroSubtitle: string;
        offersTitle: string;
        offer1: string;
        offer2: string;
        callToBook: string;
        whyEyebrow: string;
        whyTitle: string;
        highlights: [
            { title: string; description: string },
            { title: string; description: string },
            { title: string; description: string }
        ];
        propertiesEyebrow: string;
        propertiesTitle: string;
        viewAllRooms: string;
        viewRooms: string;
        testimonialsEyebrow: string;
        testimonialsTitle: string;
        testimonials: Array<{ quote: string; name: string; city: string }>;
        nearbyEyebrow: string;
        nearbyTitle: string;
        nearbySubtitle: string;
        easyAccess: string;
        nearbySpots: Array<{ city: string; name: string; distance: string; note: string }>;
        faqEyebrow: string;
        faqTitle: string;
        faqs: Array<{ q: string; a: string }>;
    };
    rooms: {
        eyebrow: string;
        title: string;
        subtitle: string;
        policyTitle: string;
        policyBody: string;
        allLocations: string;
        clearFilter: string;
        locationOf: string;
        checkInLabel: string;
        checkOutLabel: string;
        available: string;
        limited: string;
        soldOut: string;
        allocatedAtCheckIn: string;
        capacity: string;
        bedType: string;
        perNight: string;
        perBedNight: string;
        book: string;
        categories: {
            ac: { title: string; subtitle: string; capacity: string; bedType: string; amenities: string[] };
            'non-ac': { title: string; subtitle: string; capacity: string; bedType: string; amenities: string[] };
            hall: { title: string; subtitle: string; capacity: string; bedType: string; amenities: string[] };
        };
    };
    contact: {
        eyebrow: string;
        title: string;
        subtitle: string;
        ourGuidesBtn: string;
        threeLocationsBtn: string;
        managerEyebrow: string;
        managerTitleDefault: string;
        managerNoteDefault: string;
        directPhone: string;
        email: string;
        availability: string;
        mainDeskAddress: string;
        callManager: string;
        whatsapp: string;
        directions: string;
        sendMsgEyebrow: string;
        writeToDesk: string;
        writeSubtitle: string;
        yourName: string;
        phoneNumber: string;
        locationLabel: string;
        messageLabel: string;
        messagePlaceholder: string;
        sendInquiry: string;
        inquiryPrepared: string;
        inquiryThankYou: string;
        sendViaWhatsapp: string;
        sendAnother: string;
        guidesEyebrow: string;
        guidesTitle: string;
        guidesSubtitle: string;
        call: string;
        frontDesksEyebrow: string;
        frontDesksTitle: string;
    };
    login: {
        welcomeFrontDesk: string;
        joinBrand: string;
        frontDeskSubtitle: string;
        joinSubtitle: string;
        signIn: string;
        register: string;
        createAccount: string;
        signInSubtitle: string;
        registerSubtitle: string;
        emailOrMobile: string;
        password: string;
        forgotPassword: string;
        forgotHint: string;
        signingIn: string;
        needAccess: string;
        firstName: string;
        lastName: string;
        emailAddress: string;
        mobileNumber: string;
        passwordMin: string;
        creatingAccount: string;
        alreadyHaveAccount: string;
    };
    footer: {
        explore: string;
        locations: string;
        contact: string;
        viewOnMap: string;
    };
    booking: {
        backToRooms: string;
        completeBooking: string;
        stayDetails: string;
        guestDetails: string;
        paymentSummary: string;
        confirmPay: string;
        payAtHotel: string;
        totalAmount: string;
        nights: string;
    };
    guestDashboard: {
        title: string;
        subtitle: string;
        allBookings: string;
        currentStay: string;
        upcoming: string;
        pastStays: string;
        cancelled: string;
        bookNewRoom: string;
        noBookings: string;
    };
}

export const TRANSLATIONS: Record<Language, TranslationDict> = {
    en: {
        brand: {
            name: 'MBAM Sheetla Mata Guest House',
            tagline: 'Gokul · Mathura · Vrindavan',
            announcement: 'Free breakfast when you book 3 months before check-in',
            footerSummary: 'Peaceful stays in Gokul, Mathura and Vrindavan. Rooms are allocated at check-in by our staff.',
            poweredBy: 'Powered by MBAM Sheetla Mata Hospitality',
            allRights: 'All rights reserved.'
        },
        nav: {
            home: 'Home',
            ourProperties: 'Our Properties',
            rooms: 'Rooms',
            contact: 'Contact',
            myBookings: 'My Bookings',
            admin: 'Admin',
            login: 'Login',
            logout: 'Logout',
            bookNow: 'Book Now',
            call: 'Call',
            language: 'Language'
        },
        search: {
            location: 'Location',
            allLocations: 'All 3 locations',
            gokul: 'Gokul',
            mathura: 'Mathura',
            vrindavan: 'Vrindavan',
            checkIn: 'Check-in',
            checkOut: 'Check-out',
            guests: 'Guests',
            guestSingular: 'guest',
            guestPlural: 'guests',
            roomType: 'Room type',
            anyCategory: 'Any category',
            acRoom: 'AC Room',
            nonAcRoom: 'Non-AC Room',
            hallDorm: 'Hall / Dormitory',
            checkAvailability: 'Check availability'
        },
        home: {
            heroEyebrow: 'Stay in the heart of Braj',
            heroTitle: 'Rest peacefully, close to the temples',
            heroSubtitle: 'Clean, comfortable rooms and warm hospitality across Gokul, Mathura and Vrindavan.',
            offersTitle: 'Direct booking offers',
            offer1: 'Free breakfast for early bookings',
            offer2: 'Complimentary transport to local temples',
            callToBook: 'Call to book',
            whyEyebrow: 'Why stay with us',
            whyTitle: 'A simple, restful stay',
            highlights: [
                { title: 'Comfortable rooms', description: 'Clean, calm AC, Non-AC and group rooms designed for a restful stay.' },
                { title: 'Prime location', description: 'Steps away from the sacred ghats and major temples of Braj.' },
                { title: 'Warm service', description: '24/7 front-desk assistance and temple transport for families and yatris.' }
            ],
            propertiesEyebrow: 'Our properties',
            propertiesTitle: 'Three holy locations',
            viewAllRooms: 'View all rooms',
            viewRooms: 'View rooms',
            testimonialsEyebrow: 'Guest words',
            testimonialsTitle: 'What guests say',
            testimonials: [
                { quote: 'Clean rooms and a very peaceful stay, just a short walk from the ghats.', name: 'Guest review', city: 'Gokul' },
                { quote: 'Staff arranged temple transport for our family. Felt like home.', name: 'Guest review', city: 'Mathura' },
                { quote: 'Simple, calm and spotless. Perfect for a spiritual trip.', name: 'Guest review', city: 'Vrindavan' }
            ],
            nearbyEyebrow: 'Nearby temples & attractions',
            nearbyTitle: 'Minutes from sacred darshan',
            nearbySubtitle: 'Each guest house is located close to key temples and ghats across Gokul, Mathura and Vrindavan.',
            easyAccess: 'Easy e-rickshaw & shuttle access',
            nearbySpots: [
                { city: 'Gokul', name: 'Sheetla Mata Temple & Yamuna Ghats', distance: '5 min walk', note: 'Quiet morning darshan and evening Yamuna aarti along the ghats.' },
                { city: 'Gokul', name: 'Raman Reti & Chaurasi Khamba', distance: '10 min drive', note: 'Sacred sandy courtyard and ancient pillared shrine in Mahavan.' },
                { city: 'Mathura', name: 'Sri Krishna Janmabhoomi', distance: '10 min drive', note: 'The revered birthplace temple complex in the heart of Mathura.' },
                { city: 'Mathura', name: 'Dwarkadhish Temple & Vishram Ghat', distance: '12 min drive', note: 'Historic riverside ghat and vibrant temple festivities.' },
                { city: 'Vrindavan', name: 'Banke Bihari Temple', distance: '5 min walk', note: 'Beloved shrine nestled in the serene lanes of old Vrindavan.' },
                { city: 'Vrindavan', name: 'Prem Mandir & ISKCON Vrindavan', distance: '7 min drive', note: 'Illuminated white marble temple and peaceful evening kirtan.' }
            ],
            faqEyebrow: 'Good to know',
            faqTitle: 'Frequently asked questions',
            faqs: [
                { q: 'How are specific room numbers assigned?', a: 'Bookings are confirmed by room category (AC Room, Non-AC Room, or Hall / Dormitory) at your chosen location. Our front desk allocates your exact room number upon check-in so every room is freshly prepared.' },
                { q: 'What are the check-in and check-out timings?', a: 'Standard check-in is 12:00 PM (1:00 PM in Mathura) and check-out is 11:00 AM (10:00 AM in Vrindavan). Our reception desk is open 24 hours for late train or bus arrivals.' },
                { q: 'How do I avail the complimentary breakfast offer?', a: 'Guests who book at least 3 months before their check-in date receive complimentary breakfast during their stay. You can also call our front desk directly for early-booking packages and temple transport.' },
                { q: 'Are large pilgrimage groups and families accommodated?', a: 'Yes. In addition to private AC and Non-AC rooms, each property offers spacious Hall / Dormitory stays suitable for 8 to 15 guests, with extra bedding and secure storage.' }
            ]
        },
        rooms: {
            eyebrow: '3 locations · 3 room categories',
            title: 'Stay in three holy locations',
            subtitle: 'Choose Gokul, Mathura or Vrindavan, then pick AC, Non-AC or a Hall. Your exact room is allocated at check-in by our staff.',
            policyTitle: 'Front desk room allocation.',
            policyBody: 'Bookings are made by category. Specific room numbers are given on arrival so rooms are fresh and ready.',
            allLocations: 'All 3 locations',
            clearFilter: 'Clear room filter',
            locationOf: 'Location',
            checkInLabel: 'Check-in',
            checkOutLabel: 'Check-out',
            available: 'Available',
            limited: 'Limited',
            soldOut: 'Sold out',
            allocatedAtCheckIn: 'Room allocated at check-in by staff',
            capacity: 'Capacity',
            bedType: 'Bed type',
            perNight: '/ night',
            perBedNight: '/ bed / night',
            book: 'Book',
            categories: {
                ac: {
                    title: 'AC Room',
                    subtitle: 'Air-conditioned deluxe room',
                    capacity: 'Up to 2–3 guests',
                    bedType: 'King / double',
                    amenities: ['Split air conditioner', 'Attached private bath', 'Free high-speed Wi-Fi', '24/7 hot & cold water']
                },
                'non-ac': {
                    title: 'Non-AC Room',
                    subtitle: 'Standard comfort room',
                    capacity: 'Up to 2 guests',
                    bedType: 'Double / twin',
                    amenities: ['Air cooler and fan', 'Attached private bath', 'Free high-speed Wi-Fi', 'Daily housekeeping']
                },
                hall: {
                    title: 'Hall / Dormitory',
                    subtitle: 'Spacious group hall',
                    capacity: 'Up to 8–15 guests',
                    bedType: 'Bunk beds, mattresses',
                    amenities: ['Individual bedding and pillows', 'Personal storage lockers', 'Free high-speed Wi-Fi', '24/7 CCTV security']
                }
            }
        },
        contact: {
            eyebrow: 'Get in touch',
            title: 'Contact our management',
            subtitle: 'Speak directly with our guest house manager or property desk for bookings, family pilgrimages, and temple transport.',
            ourGuidesBtn: 'Our Guides',
            threeLocationsBtn: 'Three Holy Locations',
            managerEyebrow: 'Manager Information',
            managerTitleDefault: 'Guest House Manager',
            managerNoteDefault: 'Reach out directly for family stays, group hall bookings, early check-in requests, or temple transport across Gokul, Mathura and Vrindavan.',
            directPhone: 'Direct Phone',
            email: 'Email',
            availability: 'Availability',
            mainDeskAddress: 'Main Desk Address',
            callManager: 'Call Manager',
            whatsapp: 'WhatsApp',
            directions: 'Directions',
            sendMsgEyebrow: 'Send a message',
            writeToDesk: 'Write to our desk',
            writeSubtitle: 'Planning a group stay, early check-in, or temple visit? Leave a note and our manager will get back to you.',
            yourName: 'Your name *',
            phoneNumber: 'Phone number *',
            locationLabel: 'Location',
            messageLabel: 'Message *',
            messagePlaceholder: 'Check-in dates, number of guests, or any special requests…',
            sendInquiry: 'Send inquiry',
            inquiryPrepared: 'Inquiry prepared for',
            inquiryThankYou: 'Thank you. For the fastest reply, send your message directly on WhatsApp or call us.',
            sendViaWhatsapp: 'Send via WhatsApp',
            sendAnother: 'Send another inquiry',
            guidesEyebrow: 'Local pilgrimage experts',
            guidesTitle: 'Our Guides',
            guidesSubtitle: 'Trusted local guides for temple darshan, Braj parikrama, and heritage tours across Gokul, Mathura and Vrindavan.',
            call: 'Call',
            frontDesksEyebrow: 'Our front desks',
            frontDesksTitle: 'Three holy locations'
        },
        login: {
            welcomeFrontDesk: 'Welcome back to the front desk',
            joinBrand: 'Join MBAM Sheetla Mata Guest House',
            frontDeskSubtitle: 'Manage bookings, rooms and payments across Gokul, Mathura and Vrindavan.',
            joinSubtitle: 'Create a guest account to view upcoming stays, download receipts and book faster.',
            signIn: 'Sign in',
            register: 'Register',
            createAccount: 'Create account',
            signInSubtitle: 'Enter your registered email or phone number and password.',
            registerSubtitle: 'Register as a guest at MBAM Sheetla Mata Guest House.',
            emailOrMobile: 'Email or mobile number',
            password: 'Password',
            forgotPassword: 'Forgot password?',
            forgotHint: 'To reset your password, contact our front desk or ask your property super admin.',
            signingIn: 'Signing in…',
            needAccess: "Need access? Ask your property's super admin to add you.",
            firstName: 'First name *',
            lastName: 'Last name',
            emailAddress: 'Email address *',
            mobileNumber: 'Mobile number *',
            passwordMin: 'Password (min. 6 characters) *',
            creatingAccount: 'Creating account…',
            alreadyHaveAccount: 'Already have an account?'
        },
        footer: {
            explore: 'Explore',
            locations: 'Locations',
            contact: 'Contact',
            viewOnMap: 'View on map →'
        },
        booking: {
            backToRooms: 'Back to Rooms',
            completeBooking: 'Complete Your Reservation',
            stayDetails: 'Stay Details',
            guestDetails: 'Guest Information',
            paymentSummary: 'Payment Summary',
            confirmPay: 'Confirm & Pay',
            payAtHotel: 'Book Now & Pay at Hotel',
            totalAmount: 'Total Amount',
            nights: 'night(s)'
        },
        guestDashboard: {
            title: 'My Bookings',
            subtitle: 'View and manage your stays across Gokul, Mathura and Vrindavan.',
            allBookings: 'All',
            currentStay: 'Current Stay',
            upcoming: 'Upcoming',
            pastStays: 'Past',
            cancelled: 'Cancelled',
            bookNewRoom: 'Book a Room',
            noBookings: 'You have not reserved any rooms yet.'
        }
    },

    hi: {
        brand: {
            name: 'एमबीएएम शीतला माता गेस्ट हाउस',
            tagline: 'गोकुल · मथुरा · वृंदावन',
            announcement: 'चेक-इन से 3 महीने पहले बुकिंग करने पर निःशुल्क नाश्ता',
            footerSummary: 'गोकुल, मथुरा और वृंदावन में शांत और आरामदायक ठहराव। कमरा नंबर चेक-इन के समय हमारे स्टाफ द्वारा आवंटित किया जाता है।',
            poweredBy: 'एमबीएएम शीतला माता हॉस्पिटैलिटी द्वारा संचालित',
            allRights: 'सर्वाधिकार सुरक्षित।'
        },
        nav: {
            home: 'होम',
            ourProperties: 'हमारी संपत्तियां',
            rooms: 'कमरे',
            contact: 'संपर्क करें',
            myBookings: 'मेरी बुकिंग',
            admin: 'एडमिन',
            login: 'लॉगिन',
            logout: 'लॉगआउट',
            bookNow: 'बुक करें',
            call: 'कॉल करें',
            language: 'भाषा'
        },
        search: {
            location: 'स्थान',
            allLocations: 'सभी 3 स्थान',
            gokul: 'गोकुल',
            mathura: 'मथुरा',
            vrindavan: 'वृंदावन',
            checkIn: 'चेक-इन',
            checkOut: 'चेक-आउट',
            guests: 'मेहमान',
            guestSingular: 'मेहमान',
            guestPlural: 'मेहमान',
            roomType: 'कमरे का प्रकार',
            anyCategory: 'कोई भी श्रेणी',
            acRoom: 'एसी कमरा',
            nonAcRoom: 'नॉन-एसी कमरा',
            hallDorm: 'हॉल / डॉर्मिटरी',
            checkAvailability: 'उपलब्धता देखें'
        },
        home: {
            heroEyebrow: 'ब्रज भूमि के हृदय में ठहराव',
            heroTitle: 'मंदिरों के पास, शांत और सुखद विश्राम',
            heroSubtitle: 'गोकुल, मथुरा और वृंदावन में स्वच्छ, आरामदायक कमरे और आत्मीय आतिथ्य।',
            offersTitle: 'सीधी बुकिंग के विशेष ऑफ़र',
            offer1: 'अग्रिम बुकिंग पर निःशुल्क नाश्ता',
            offer2: 'स्थानीय मंदिरों के लिए निःशुल्क परिवहन सुविधा',
            callToBook: 'बुकिंग के लिए कॉल करें',
            whyEyebrow: 'हमारे साथ क्यों ठहरें',
            whyTitle: 'सरल, शांत और सुखद अनुभव',
            highlights: [
                { title: 'आरामदायक कमरे', description: 'शांत विश्राम के लिए स्वच्छ एसी, नॉन-एसी और समूह हॉल।' },
                { title: 'प्रमुख स्थान', description: 'पवित्र यमुना घाटों और ब्रज के प्रमुख मंदिरों के बिल्कुल पास।' },
                { title: 'आत्मीय सेवा', description: 'परिवारों और यात्रियों के लिए 24/7 सहायता और मंदिर दर्शन व्यवस्था।' }
            ],
            propertiesEyebrow: 'हमारी संपत्तियां',
            propertiesTitle: 'तीन पवित्र स्थान',
            viewAllRooms: 'सभी कमरे देखें',
            viewRooms: 'कमरे देखें',
            testimonialsEyebrow: 'अतिथियों के अनुभव',
            testimonialsTitle: 'हमारे मेहमान क्या कहते हैं',
            testimonials: [
                { quote: 'बहुत साफ-सुथरे कमरे और शांत माहौल, घाट से बस कुछ मिनट की पैदल दूरी पर।', name: 'अतिथि समीक्षा', city: 'गोकुल' },
                { quote: 'स्टाफ ने हमारे परिवार के लिए मंदिर दर्शन वाहन की व्यवस्था की। घर जैसा अनुभव मिला।', name: 'अतिथि समीक्षा', city: 'मथुरा' },
                { quote: 'सरल, शांत और अत्यंत स्वच्छ। धार्मिक यात्रा के लिए सर्वोत्तम स्थान।', name: 'अतिथि समीक्षा', city: 'वृंदावन' }
            ],
            nearbyEyebrow: 'नजदीकी मंदिर एवं दर्शनीय स्थल',
            nearbyTitle: 'पवित्र दर्शन से बस कुछ मिनट दूर',
            nearbySubtitle: 'हमारा प्रत्येक गेस्ट हाउस गोकुल, मथुरा और वृंदावन के प्रमुख मंदिरों व घाटों के पास स्थित है।',
            easyAccess: 'ई-रिक्शा और शटल की आसान सुविधा',
            nearbySpots: [
                { city: 'गोकुल', name: 'शीतला माता मंदिर और यमुना घाट', distance: '5 मिनट पैदल', note: 'प्रातःकालीन दर्शन और संध्या यमुना आरती के लिए शांत स्थान।' },
                { city: 'गोकुल', name: 'रमण रेती और चौरासी खंभा', distance: '10 मिनट ड्राइव', note: 'महावन में पवित्र रेत प्रांगण और प्राचीन स्तंभ मंदिर।' },
                { city: 'मथुरा', name: 'श्री कृष्ण जन्मभूमि', distance: '10 मिनट ड्राइव', note: 'मथुरा के केंद्र में स्थित परम पावन जन्मस्थान मंदिर।' },
                { city: 'मथुरा', name: 'द्वारकाधीश मंदिर और विश्राम घाट', distance: '12 मिनट ड्राइव', note: 'ऐतिहासिक यमुना घाट और भव्य मंदिर उत्सव।' },
                { city: 'वृंदावन', name: 'बांके बिहारी मंदिर', distance: '5 मिनट पैदल', note: 'प्राचीन वृंदावन की पावन गलियों में स्थित प्रिय मंदिर।' },
                { city: 'वृंदावन', name: 'प्रेम मंदिर और इस्कॉन वृंदावन', distance: '7 मिनट ड्राइव', note: 'श्वेत संगमरमर का भव्य मंदिर और मधुर संध्या कीर्तन।' }
            ],
            faqEyebrow: 'महत्वपूर्ण जानकारी',
            faqTitle: 'अक्सर पूछे जाने वाले प्रश्न',
            faqs: [
                { q: 'कमरा नंबर कैसे आवंटित किया जाता है?', a: 'बुकिंग आपके चुने गए स्थान पर कमरे की श्रेणी (एसी, नॉन-एसी या हॉल) के आधार पर होती है। चेक-इन के समय हमारा फ्रंट डेस्क स्टाफ स्वच्छ और तैयार कमरा आवंटित करता है।' },
                { q: 'चेक-इन और चेक-आउट का समय क्या है?', a: 'सामान्य चेक-इन दोपहर 12:00 बजे (मथुरा में 1:00 बजे) और चेक-आउट सुबह 11:00 बजे (वृंदावन में 10:00 बजे) है। हमारा रिसेप्शन 24 घंटे खुला रहता है।' },
                { q: 'निःशुल्क नाश्ते का लाभ कैसे मिलता है?', a: 'चेक-इन से कम से कम 3 महीने पहले बुकिंग करने वाले अतिथियों को ठहराव के दौरान निःशुल्क नाश्ता मिलता है।' },
                { q: 'क्या बड़े परिवारों और यात्री समूहों के लिए व्यवस्था है?', a: 'हाँ, निजी एसी और नॉन-एसी कमरों के अलावा प्रत्येक स्थान पर 8 से 15 यात्रियों के लिए विशाल हॉल / डॉर्मिटरी उपलब्ध है।' }
            ]
        },
        rooms: {
            eyebrow: '3 स्थान · 3 कमरा श्रेणियां',
            title: 'तीन पवित्र स्थानों पर ठहरें',
            subtitle: 'गोकुल, मथुरा या वृंदावन चुनें, फिर एसी, नॉन-एसी या हॉल का चयन करें। चेक-इन पर हमारे स्टाफ द्वारा कमरा आवंटित किया जाएगा।',
            policyTitle: 'फ्रंट डेस्क कमरा आवंटन नीति।',
            policyBody: 'बुकिंग श्रेणी के अनुसार की जाती है। आगमन पर स्वच्छ और तैयार कमरा नंबर दिया जाता है।',
            allLocations: 'सभी 3 स्थान',
            clearFilter: 'फ़िल्टर हटाएं',
            locationOf: 'स्थान',
            checkInLabel: 'चेक-इन',
            checkOutLabel: 'चेक-आउट',
            available: 'उपलब्ध',
            limited: 'सीमित',
            soldOut: 'उपलब्ध नहीं',
            allocatedAtCheckIn: 'चेक-इन पर स्टाफ द्वारा कमरा आवंटित',
            capacity: 'क्षमता',
            bedType: 'बिस्तर प्रकार',
            perNight: '/ रात',
            perBedNight: '/ बिस्तर / रात',
            book: 'बुक करें',
            categories: {
                ac: {
                    title: 'एसी कमरा',
                    subtitle: 'वातानुकूलित डीलक्स कमरा',
                    capacity: '2–3 मेहमान तक',
                    bedType: 'किंग / डबल बेड',
                    amenities: ['स्प्लिट एयर कंडीशनर', 'संलग्न निजी बाथरूम', 'निःशुल्क हाई-स्पीड वाई-फ़ाई', '24/7 गर्म व ठंडा पानी']
                },
                'non-ac': {
                    title: 'नॉन-एसी कमरा',
                    subtitle: 'मानक आरामदायक कमरा',
                    capacity: '2 मेहमान तक',
                    bedType: 'डबल / ट्विन बेड',
                    amenities: ['एयर कूलर और पंखा', 'संलग्न निजी बाथरूम', 'निःशुल्क हाई-स्पीड वाई-फ़ाई', 'दैनिक सफाई सेवा']
                },
                hall: {
                    title: 'हॉल / डॉर्मिटरी',
                    subtitle: 'विशाल समूह हॉल',
                    capacity: '8–15 मेहमान तक',
                    bedType: 'बंक बेड व गद्दे',
                    amenities: ['अलग बिस्तर और तकिये', 'व्यक्तिगत लॉकर सुविधा', 'निःशुल्क हाई-स्पीड वाई-फ़ाई', '24/7 सीसीटीवी सुरक्षा']
                }
            }
        },
        contact: {
            eyebrow: 'संपर्क सूत्र',
            title: 'हमारे प्रबंधन से संपर्क करें',
            subtitle: 'बुकिंग, पारिवारिक तीर्थयात्रा और मंदिर परिवहन के लिए सीधे हमारे गेस्ट हाउस मैनेजर से बात करें।',
            ourGuidesBtn: 'हमारे गाइड',
            threeLocationsBtn: 'तीन पवित्र स्थान',
            managerEyebrow: 'मैनेजर जानकारी',
            managerTitleDefault: 'गेस्ट हाउस मैनेजर',
            managerNoteDefault: 'गोकुल, मथुरा और वृंदावन में पारिवारिक ठहराव, समूह हॉल बुकिंग, अर्ली चेक-इन या मंदिर परिवहन के लिए सीधे संपर्क करें।',
            directPhone: 'सीधा फ़ोन',
            email: 'ईमेल',
            availability: 'उपलब्धता समय',
            mainDeskAddress: 'मुख्य डेस्क पता',
            callManager: 'मैनेजर को कॉल करें',
            whatsapp: 'व्हाट्सएप',
            directions: 'दिशा-निर्देश',
            sendMsgEyebrow: 'संदेश भेजें',
            writeToDesk: 'हमारे डेस्क को लिखें',
            writeSubtitle: 'समूह यात्रा, अर्ली चेक-इन या मंदिर दर्शन की योजना बना रहे हैं? हमें संदेश भेजें।',
            yourName: 'आपका नाम *',
            phoneNumber: 'फ़ोन नंबर *',
            locationLabel: 'स्थान',
            messageLabel: 'संदेश *',
            messagePlaceholder: 'चेक-इन तिथि, मेहमानों की संख्या या कोई विशेष अनुरोध लिखें…',
            sendInquiry: 'संदेश भेजें',
            inquiryPrepared: 'आपका संदेश तैयार है:',
            inquiryThankYou: 'धन्यवाद। तुरंत उत्तर के लिए व्हाट्सएप पर भेजें या सीधे कॉल करें।',
            sendViaWhatsapp: 'व्हाट्सएप से भेजें',
            sendAnother: 'एक और संदेश भेजें',
            guidesEyebrow: 'स्थानीय तीर्थ विशेषज्ञ',
            guidesTitle: 'हमारे गाइड',
            guidesSubtitle: 'गोकुल, मथुरा और वृंदावन में मंदिर दर्शन और ब्रज परिक्रमा के लिए विश्वसनीय स्थानीय गाइड।',
            call: 'कॉल करें',
            frontDesksEyebrow: 'हमारे फ्रंट डेस्क',
            frontDesksTitle: 'तीन पवित्र स्थान'
        },
        login: {
            welcomeFrontDesk: 'फ्रंट डेस्क पर पुनः स्वागत है',
            joinBrand: 'एमबीएएम शीतला माता गेस्ट हाउस से जुड़ें',
            frontDeskSubtitle: 'गोकुल, मथुरा और वृंदावन में बुकिंग, कमरे और भुगतान प्रबंधित करें।',
            joinSubtitle: 'अपनी आगामी बुकिंग देखने और तेज़ बुकिंग के लिए अतिथि खाता बनाएं।',
            signIn: 'साइन इन',
            register: 'रजिस्टर करें',
            createAccount: 'खाता बनाएं',
            signInSubtitle: 'अपना पंजीकृत ईमेल या मोबाइल नंबर और पासवर्ड दर्ज करें।',
            registerSubtitle: 'एमबीएएम शीतला माता गेस्ट हाउस में अतिथि के रूप में पंजीकरण करें।',
            emailOrMobile: 'ईमेल या मोबाइल नंबर',
            password: 'पासवर्ड',
            forgotPassword: 'पासवर्ड भूल गए?',
            forgotHint: 'पासवर्ड रीसेट करने के लिए हमारे फ्रंट डेस्क से संपर्क करें।',
            signingIn: 'साइन इन हो रहा है…',
            needAccess: 'एक्सेस चाहिए? अपने सुपर एडमिन से संपर्क करें।',
            firstName: 'पहला नाम *',
            lastName: 'अंतिम नाम',
            emailAddress: 'ईमेल पता *',
            mobileNumber: 'मोबाइल नंबर *',
            passwordMin: 'पासवर्ड (कम से कम 6 अक्षर) *',
            creatingAccount: 'खाता बन रहा है…',
            alreadyHaveAccount: 'क्या आपका पहले से खाता है?'
        },
        footer: {
            explore: 'खोजें',
            locations: 'स्थान',
            contact: 'संपर्क',
            viewOnMap: 'नक्शे पर देखें →'
        },
        booking: {
            backToRooms: 'कमरों पर वापस जाएं',
            completeBooking: 'अपनी बुकिंग पूरी करें',
            stayDetails: 'ठहराव का विवरण',
            guestDetails: 'अतिथि विवरण',
            paymentSummary: 'भुगतान सारांश',
            confirmPay: 'पुष्टि करें और भुगतान करें',
            payAtHotel: 'बुक करें और होटल में भुगतान करें',
            totalAmount: 'कुल राशि',
            nights: 'रात'
        },
        guestDashboard: {
            title: 'मेरी बुकिंग',
            subtitle: 'गोकुल, मथुरा और वृंदावन में अपनी बुकिंग देखें और प्रबंधित करें।',
            allBookings: 'सभी',
            currentStay: 'वर्तमान ठहराव',
            upcoming: 'आगामी',
            pastStays: 'पिछली',
            cancelled: 'रद्द की गई',
            bookNewRoom: 'नया कमरा बुक करें',
            noBookings: 'आपने अभी तक कोई कमरा बुक नहीं किया है।'
        }
    },

    mr: {
        brand: {
            name: 'एमबीएएम शीतला माता गेस्ट हाऊस',
            tagline: 'गोकुळ · मथुरा · वृंदावन',
            announcement: 'चेक-इनच्या ३ महिने आधी बुकिंग केल्यास मोफत नाश्ता',
            footerSummary: 'गोकुळ, मथुरा आणि वृंदावनमध्ये शांत व आरामदायी निवास. चेक-इनच्या वेळी आमच्या कर्मचाऱ्यांकडून खोली क्रमांक दिला जातो.',
            poweredBy: 'एमबीएएम शीतला माता हॉस्पिटॅलिटी द्वारा संचालित',
            allRights: 'सर्व हक्क राखीव.'
        },
        nav: {
            home: 'मुख्यपृष्ठ',
            ourProperties: 'आमची ठिकाणे',
            rooms: 'खोल्या',
            contact: 'संपर्क',
            myBookings: 'माझ्या बुकिंग्ज',
            admin: 'अ‍ॅडमिन',
            login: 'लॉगिन',
            logout: 'लॉगआउट',
            bookNow: 'आता बुक करा',
            call: 'कॉल करा',
            language: 'भाषा'
        },
        search: {
            location: 'ठिकाण',
            allLocations: 'सर्व ३ ठिकाणे',
            gokul: 'गोकुळ',
            mathura: 'मथुरा',
            vrindavan: 'वृंदावन',
            checkIn: 'चेक-इन',
            checkOut: 'चेक-आउट',
            guests: 'पाहुणे',
            guestSingular: 'पाहुणा',
            guestPlural: 'पाहुणे',
            roomType: 'खोलीचा प्रकार',
            anyCategory: 'कोणताही प्रकार',
            acRoom: 'एसी खोली',
            nonAcRoom: 'नॉन-एसी खोली',
            hallDorm: 'हॉल / डॉर्मिटरी',
            checkAvailability: 'उपलब्धता तपासा'
        },
        home: {
            heroEyebrow: 'ब्रज भूमीच्या हृदयात निवास',
            heroTitle: 'मंदिरांजवळ, शांत आणि सुखद विश्रांती',
            heroSubtitle: 'गोकुळ, मथुरा आणि वृंदावनमध्ये स्वच्छ, आरामदायी खोल्या आणि आपुलकीचा पाहुणचार.',
            offersTitle: 'थेट बुकिंगवरील खास ऑफर्स',
            offer1: 'आगाऊ बुकिंगवर मोफत नाश्ता',
            offer2: 'स्थानिक मंदिरांसाठी मोफत वाहतूक सुविधा',
            callToBook: 'बुकिंगसाठी कॉल करा',
            whyEyebrow: 'आमच्याकडे का राहावे',
            whyTitle: 'साधा, शांत आणि सुखद अनुभव',
            highlights: [
                { title: 'आरामदायी खोल्या', description: 'शांत विश्रांतीसाठी स्वच्छ एसी, नॉन-एसी आणि ग्रुप हॉल.' },
                { title: 'प्रमुख ठिकाण', description: 'पवित्र यमुना घाट आणि ब्रजमधील प्रमुख मंदिरांच्या अगदी जवळ.' },
                { title: 'आपुलकीची सेवा', description: 'कुटुंबे आणि यात्रेकरूंसाठी २४/७ मदत आणि मंदिर दर्शन व्यवस्था.' }
            ],
            propertiesEyebrow: 'आमची ठिकाणे',
            propertiesTitle: 'तीन पवित्र स्थाने',
            viewAllRooms: 'सर्व खोल्या पहा',
            viewRooms: 'खोल्या पहा',
            testimonialsEyebrow: 'पाहुण्यांचे अनुभव',
            testimonialsTitle: 'आमचे पाहुणे काय म्हणतात',
            testimonials: [
                { quote: 'अतिशय स्वच्छ खोल्या आणि शांत वातावरण, घाटापासून अगदी जवळ.', name: 'पाहुणे अभिप्राय', city: 'गोकुळ' },
                { quote: 'कर्मचाऱ्यांनी आमच्या कुटुंबासाठी मंदिर दर्शनाची व्यवस्था केली. घरासारखे वाटले.', name: 'पाहुणे अभिप्राय', city: 'मथुरा' },
                { quote: 'साधे, शांत आणि स्वच्छ. तीर्थयात्रेसाठी उत्तम निवासस्थान.', name: 'पाहुणे अभिप्राय', city: 'वृंदावन' }
            ],
            nearbyEyebrow: 'जवळची मंदिरे व प्रेक्षणीय स्थळे',
            nearbyTitle: 'पवित्र दर्शनापासून काही मिनिटांवर',
            nearbySubtitle: 'आमचे प्रत्येक गेस्ट हाऊस गोकुळ, मथुरा आणि वृंदावनमधील प्रमुख मंदिरांजवळ आहे.',
            easyAccess: 'ई-रिक्षा व शटलची सोपी सोय',
            nearbySpots: [
                { city: 'गोकुळ', name: 'शीतला माता मंदिर आणि यमुना घाट', distance: '५ मिनिटे चालत', note: 'सकाळचे शांत दर्शन आणि संध्याकाळची यमुना आरती.' },
                { city: 'गोकुळ', name: 'रमण रेती आणि चौरासी खांब', distance: '१० मिनिटे प्रवास', note: 'महावनमधील पवित्र वाळूचे प्रांगण आणि प्राचीन मंदिर.' },
                { city: 'मथुरा', name: 'श्री कृष्ण जन्मभूमी', distance: '१० मिनिटे प्रवास', note: 'मथुरेच्या मध्यभागी असलेले पावन जन्मस्थान मंदिर.' },
                { city: 'मथुरा', name: 'द्वारकाधीश मंदिर आणि विश्राम घाट', distance: '१२ मिनिटे प्रवास', note: 'ऐतिहासिक यमुना घाट आणि भक्तिमय उत्सव.' },
                { city: 'वृंदावन', name: 'बांके बिहारी मंदिर', distance: '५ मिनिटे चालत', note: 'जुन्या वृंदावनमधील अत्यंत प्रसिद्ध व प्रिय मंदिर.' },
                { city: 'वृंदावन', name: 'प्रेम मंदिर आणि इस्कॉन वृंदावन', distance: '७ मिनिटे प्रवास', note: 'पांढऱ्या संगमरवरी मंदिराची रोषणाई आणि संध्याकाळचे कीर्तन.' }
            ],
            faqEyebrow: 'उपयुक्त माहिती',
            faqTitle: 'नेहमी विचारले जाणारे प्रश्न',
            faqs: [
                { q: 'खोली क्रमांक कसा दिला जातो?', a: 'बुकिंग खोलीच्या प्रकारानुसार (एसी, नॉन-एसी किंवा हॉल) केली जाते. चेक-इनच्या वेळी आमचे कर्मचारी स्वच्छ आणि तयार खोली देतात.' },
                { q: 'चेक-इन आणि चेक-आउटच्या वेळा काय आहेत?', a: 'चेक-इन दुपारी १२:०० वाजता (मथुरेत १:०० वाजता) आणि चेक-आउट सकाळी ११:०० वाजता (वृंदावनमध्ये १०:०० वाजता) आहे. रिसेप्शन २४ तास सुरू असते.' },
                { q: 'मोफत नाश्त्याची ऑफर कशी मिळेल?', a: 'चेक-इनच्या किमान ३ महिने आधी बुकिंग करणाऱ्या पाहुण्यांना मोफत नाश्ता दिला जातो.' },
                { q: 'मोठ्या कुटुंबांसाठी आणि यात्रेकरू गटांसाठी सोय आहे का?', a: 'होय, खाजगी एसी व नॉन-एसी खोल्यांव्यतिरिक्त ८ ते १५ पाहुण्यांसाठी प्रशस्त हॉल / डॉर्मिटरी उपलब्ध आहे.' }
            ]
        },
        rooms: {
            eyebrow: '३ ठिकाणे · ३ खोली प्रकार',
            title: 'तीन पवित्र स्थानांवर निवास करा',
            subtitle: 'गोकुळ, मथुरा किंवा वृंदावन निवडा आणि एसी, नॉन-एसी किंवा हॉल बुक करा. चेक-इनवर खोली क्रमांक दिला जातो.',
            policyTitle: 'फ्रंट डेस्क खोली वाटप धोरण.',
            policyBody: 'बुकिंग प्रकारानुसार केली जाते. आगमनानंतर स्वच्छ आणि तयार खोली दिली जाते.',
            allLocations: 'सर्व ३ ठिकाणे',
            clearFilter: 'फिल्टर काढा',
            locationOf: 'ठिकाण',
            checkInLabel: 'चेक-इन',
            checkOutLabel: 'चेक-आउट',
            available: 'उपलब्ध',
            limited: 'मर्यादित',
            soldOut: 'उपलब्ध नाही',
            allocatedAtCheckIn: 'चेक-इनवर कर्मचाऱ्यांकडून खोली वाटप',
            capacity: 'क्षमता',
            bedType: 'बेड प्रकार',
            perNight: '/ रात्र',
            perBedNight: '/ बेड / रात्र',
            book: 'बुक करा',
            categories: {
                ac: {
                    title: 'एसी खोली',
                    subtitle: 'वातानुकूलित डीलक्स खोली',
                    capacity: '२–३ पाहुण्यांपर्यंत',
                    bedType: 'किंग / डबल बेड',
                    amenities: ['स्प्लिट एअर कंडिशनर', 'स्वतंत्र स्वच्छतागृह', 'मोफत हाय-स्पीड वाय-फाय', '२४/७ गरम व थंड पाणी']
                },
                'non-ac': {
                    title: 'नॉन-एसी खोली',
                    subtitle: 'साधी आरामदायी खोली',
                    capacity: '२ पाहुण्यांपर्यंत',
                    bedType: 'डबल / ट्विन बेड',
                    amenities: ['एअर कूलर आणि पंखा', 'स्वतंत्र स्वच्छतागृह', 'मोफत हाय-स्पीड वाय-फाय', 'दैनिक स्वच्छता']
                },
                hall: {
                    title: 'हॉल / डॉर्मिटरी',
                    subtitle: 'प्रशस्त ग्रुप हॉल',
                    capacity: '८–१५ पाहुण्यांपर्यंत',
                    bedType: 'बंक बेड व गाद्या',
                    amenities: ['स्वतंत्र बिछाना व उश्या', 'वैयक्तिक लॉकर सुविधा', 'मोफत हाय-स्पीड वाय-फाय', '२४/७ सीसीटीव्ही सुरक्षा']
                }
            }
        },
        contact: {
            eyebrow: 'संपर्क साधा',
            title: 'आमच्या व्यवस्थापनाशी संपर्क साधा',
            subtitle: 'बुकिंग, कौटुंबिक तीर्थयात्रा आणि मंदिर वाहतुकीसाठी थेट आमच्या गेस्ट हाऊस मॅनेजरशी बोला.',
            ourGuidesBtn: 'आमचे मार्गदर्शक',
            threeLocationsBtn: 'तीन पवित्र स्थाने',
            managerEyebrow: 'मॅनेजर माहिती',
            managerTitleDefault: 'गेस्ट हाऊस मॅनेजर',
            managerNoteDefault: 'गोकुळ, मथुरा आणि वृंदावनमधील निवास, ग्रुप हॉल बुकिंग किंवा मंदिर वाहतुकीसाठी थेट संपर्क साधा.',
            directPhone: 'थेट फोन',
            email: 'ईमेल',
            availability: 'उपलब्धता',
            mainDeskAddress: 'मुख्य पत्ता',
            callManager: 'मॅनेजरला कॉल करा',
            whatsapp: 'व्हॉट्सअ‍ॅप',
            directions: 'दिशा-निर्देश',
            sendMsgEyebrow: 'संदेश पाठवा',
            writeToDesk: 'आम्हाला संदेश लिहा',
            writeSubtitle: 'गट प्रवास किंवा विशेष विनंतीसाठी संदेश पाठवा; आमचे मॅनेजर लवकरच संपर्क साधतील.',
            yourName: 'तुमचे नाव *',
            phoneNumber: 'फोन नंबर *',
            locationLabel: 'ठिकाण',
            messageLabel: 'संदेश *',
            messagePlaceholder: 'चेक-इन तारीख, पाहुण्यांची संख्या किंवा विशेष विनंती लिहा…',
            sendInquiry: 'संदेश पाठवा',
            inquiryPrepared: 'संदेश तयार आहे:',
            inquiryThankYou: 'धन्यवाद. त्वरित उत्तरासाठी व्हॉट्सअ‍ॅपवर पाठवा किंवा थेट कॉल करा.',
            sendViaWhatsapp: 'व्हॉट्सअ‍ॅपने पाठवा',
            sendAnother: 'आणखी संदेश पाठवा',
            guidesEyebrow: 'स्थानिक तीर्थ तज्ज्ञ',
            guidesTitle: 'आमचे मार्गदर्शक',
            guidesSubtitle: 'गोकुळ, मथुरा आणि वृंदावनमधील मंदिर दर्शन व ब्रज परिक्रमेसाठी विश्वासार्ह स्थानिक मार्गदर्शक.',
            call: 'कॉल करा',
            frontDesksEyebrow: 'आमचे फ्रंट डेस्क',
            frontDesksTitle: 'तीन पवित्र स्थाने'
        },
        login: {
            welcomeFrontDesk: 'फ्रंट डेस्कवर पुन्हा स्वागत आहे',
            joinBrand: 'एमबीएएम शीतला माता गेस्ट हाऊसमध्ये सामील व्हा',
            frontDeskSubtitle: 'गोकुळ, मथुरा आणि वृंदावनमधील बुकिंग्ज, खोल्या आणि पेमेंट्स व्यवस्थापित करा.',
            joinSubtitle: 'तुमच्या बुकिंग्ज पाहण्यासाठी आणि जलद बुकिंगसाठी पाहुणे खाते तयार करा.',
            signIn: 'साइन इन',
            register: 'नोंदणी करा',
            createAccount: 'खाते तयार करा',
            signInSubtitle: 'तुमचा नोंदणीकृत ईमेल किंवा मोबाईल नंबर आणि पासवर्ड प्रविष्ट करा.',
            registerSubtitle: 'एमबीएएम शीतला माता गेस्ट हाऊसमध्ये पाहुणे म्हणून नोंदणी करा.',
            emailOrMobile: 'ईमेल किंवा मोबाईल नंबर',
            password: 'पासवर्ड',
            forgotPassword: 'पासवर्ड विसरलात?',
            forgotHint: 'पासवर्ड रीसेट करण्यासाठी आमच्या फ्रंट डेस्कशी संपर्क साधा.',
            signingIn: 'साइन इन होत आहे…',
            needAccess: 'अ‍ॅक्सेस हवा आहे? तुमच्या सुपर अ‍ॅडमिनशी संपर्क साधा.',
            firstName: 'पहिले नाव *',
            lastName: 'आडनाव',
            emailAddress: 'ईमेल पत्ता *',
            mobileNumber: 'मोबाईल नंबर *',
            passwordMin: 'पासवर्ड (किमान ६ अक्षरे) *',
            creatingAccount: 'खाते तयार होत आहे…',
            alreadyHaveAccount: 'आधीपासून खाते आहे का?'
        },
        footer: {
            explore: 'पहा',
            locations: 'ठिकाणे',
            contact: 'संपर्क',
            viewOnMap: 'नकाशावर पहा →'
        },
        booking: {
            backToRooms: 'खोल्यांवर परत जा',
            completeBooking: 'तुमची बुकिंग पूर्ण करा',
            stayDetails: 'निवास तपशील',
            guestDetails: 'पाहुण्यांची माहिती',
            paymentSummary: 'पेमेंट सारांश',
            confirmPay: 'निश्चित करा आणि पैसे भरा',
            payAtHotel: 'बुक करा आणि हॉटेलमध्ये पैसे भरा',
            totalAmount: 'एकूण रक्कम',
            nights: 'रात्री'
        },
        guestDashboard: {
            title: 'माझ्या बुकिंग्ज',
            subtitle: 'गोकुळ, मथुरा आणि वृंदावनमधील तुमच्या बुकिंग्ज पहा व व्यवस्थापित करा.',
            allBookings: 'सर्व',
            currentStay: 'सध्याचा निवास',
            upcoming: 'आगामी',
            pastStays: 'मागील',
            cancelled: 'रद्द केलेले',
            bookNewRoom: 'नवीन खोली बुक करा',
            noBookings: 'तुम्ही अद्याप कोणतीही खोली बुक केलेली नाही.'
        }
    },

    gu: {
        brand: {
            name: 'એમબીએએમ શીતલા માતા ગેસ્ટ હાઉસ',
            tagline: 'ગોકુળ · મથુરા · વૃંદાવન',
            announcement: 'ચેક-ઇનના ૩ મહિના પહેલાં બુકિંગ કરવા પર મફત નાસ્તો',
            footerSummary: 'ગોકુળ, મથુરા અને વૃંદાવનમાં શાંત અને આરામદાયક રોકાણ. ચેક-ઇન સમયે અમારા સ્ટાફ દ્વારા રૂમ નંબર ફાળવવામાં આવે છે.',
            poweredBy: 'એમબીએએમ શીતલા માતા હોસ્પિટાલિટી દ્વારા સંચાલિત',
            allRights: 'સર્વ હક્ક અનામત.'
        },
        nav: {
            home: 'હોમ',
            ourProperties: 'અમારી જગ્યાઓ',
            rooms: 'રૂમ્સ',
            contact: 'સંપર્ક',
            myBookings: 'મારા બુકિંગ',
            admin: 'એડમિન',
            login: 'લોગિન',
            logout: 'લોગઆઉટ',
            bookNow: 'બુક કરો',
            call: 'કૉલ કરો',
            language: 'ભાષા'
        },
        search: {
            location: 'સ્થળ',
            allLocations: 'બધા ૩ સ્થળો',
            gokul: 'ગોકુળ',
            mathura: 'મથુરા',
            vrindavan: 'વૃંદાવન',
            checkIn: 'ચેક-ઇન',
            checkOut: 'ચેક-આઉટ',
            guests: 'મહેમાનો',
            guestSingular: 'મહેમાન',
            guestPlural: 'મહેમાનો',
            roomType: 'રૂમનો પ્રકાર',
            anyCategory: 'કોઈપણ પ્રકાર',
            acRoom: 'એસી રૂમ',
            nonAcRoom: 'નોન-એસી રૂમ',
            hallDorm: 'હોલ / ડોર્મિટરી',
            checkAvailability: 'ઉપલબ્ધતા જુઓ'
        },
        home: {
            heroEyebrow: 'બ્રજ ભૂમિના હૃદયમાં રોકાણ',
            heroTitle: 'મંદિરોની નજીક, શાંત અને સુખદ વિશ્રામ',
            heroSubtitle: 'ગોકુળ, મથુરા અને વૃંદાવનમાં સ્વચ્છ, આરામદાયક રૂમ અને આત્મીય આતિથ્ય.',
            offersTitle: 'સીધા બુકિંગ માટે ખાસ ઓફર',
            offer1: 'અગાઉથી બુકિંગ પર મફત નાસ્તો',
            offer2: 'સ્થાનિક મંદિરો માટે મફત પરિવહન સુવિધા',
            callToBook: 'બુકિંગ માટે કૉલ કરો',
            whyEyebrow: 'અમારી સાથે કેમ રોકાવું',
            whyTitle: 'સરળ, શાંત અને સુખદ અનુભવ',
            highlights: [
                { title: 'આરામદાયક રૂમ', description: 'શાંત વિશ્રામ માટે સ્વચ્છ એસી, નોન-એસી અને ગ્રુપ હોલ.' },
                { title: 'મુખ્ય સ્થાન', description: 'પવિત્ર યમુના ઘાટ અને બ્રજના મુખ્ય મંદિરોની બિલકુલ નજીક.' },
                { title: 'આત્મીય સેવા', description: 'પરિવારો અને યાત્રીઓ માટે ૨૪/૭ સહાય અને મંદિર દર્શન વ્યવસ્થા.' }
            ],
            propertiesEyebrow: 'અમારી જગ્યાઓ',
            propertiesTitle: 'ત્રણ પવિત્ર સ્થળો',
            viewAllRooms: 'બધા રૂમ જુઓ',
            viewRooms: 'રૂમ જુઓ',
            testimonialsEyebrow: 'મહેમાનોના અનુભવો',
            testimonialsTitle: 'અમારા મહેમાનો શું કહે છે',
            testimonials: [
                { quote: 'ખૂબ જ સ્વચ્છ રૂમ અને શાંત વાતાવરણ, ઘાટથી થોડા જ ડગલાં દૂર.', name: 'મહેમાન પ્રતિભાવ', city: 'ગોકુળ' },
                { quote: 'સ્ટાફે અમારા પરિવાર માટે મંદિર દર્શન વાહનની વ્યવસ્થા કરી. ઘર જેવું લાગ્યું.', name: 'મહેમાન પ્રતિભાવ', city: 'મથુરા' },
                { quote: 'સરળ, શાંત અને એકદમ સ્વચ્છ. ધાર્મિક યાત્રા માટે શ્રેષ્ઠ સ્થળ.', name: 'મહેમાન પ્રતિભાવ', city: 'વૃંદાવન' }
            ],
            nearbyEyebrow: 'નજીકના મંદિરો અને દર્શનીય સ્થળો',
            nearbyTitle: 'પવિત્ર દર્શનથી થોડી જ મિનિટો દૂર',
            nearbySubtitle: 'અમારું દરેક ગેસ્ટ હાઉસ ગોકુળ, મથુરા અને વૃંદાવનના મુખ્ય મંદિરો અને ઘાટની નજીક છે.',
            easyAccess: 'ઇ-રિક્ષા અને શટલની સરળ સુવિધા',
            nearbySpots: [
                { city: 'ગોકુળ', name: 'શીતલા માતા મંદિર અને યમુના ઘાટ', distance: '૫ મિનિટ ચાલીને', note: 'સવારના શાંત દર્શન અને સાંજની યમુના આરતી.' },
                { city: 'ગોકુળ', name: 'રમણ રેતી અને ચોરાસી ખંભા', distance: '૧૦ મિનિટ ડ્રાઇવ', note: 'મહાવનમાં પવિત્ર રેતીનું પ્રાંગણ અને પ્રાચીન મંદિર.' },
                { city: 'મથુરા', name: 'શ્રી કૃષ્ણ જન્મભૂમિ', distance: '૧૦ મિનિટ ડ્રાઇવ', note: 'મથુરાના મધ્યમાં આવેલું પાવન જન્મસ્થાન મંદિર.' },
                { city: 'મથુરા', name: 'દ્વારકાધીશ મંદિર અને વિશ્રામ ઘાટ', distance: '૧૨ મિનિટ ડ્રાઇવ', note: 'ઐતિહાસિક યમુના ઘાટ અને ભક્તિમય ઉત્સવો.' },
                { city: 'વૃંદાવન', name: 'બાંકે બિહારી મંદિર', distance: '૫ મિનિટ ચાલીને', note: 'જૂના વૃંદાવનની પાવન ગલીઓમાં આવેલું પ્રિય મંદિર.' },
                { city: 'વૃંદાવન', name: 'પ્રેમ મંદિર અને ઇસ્કોન વૃંદાવન', distance: '૭ મિનિટ ડ્રાઇવ', note: 'સફેદ આરસનું ભવ્ય મંદિર અને મધુર સાંજનું કીર્તન.' }
            ],
            faqEyebrow: 'મહત્વની માહિતી',
            faqTitle: 'વારંવાર પૂછાતા પ્રશ્નો',
            faqs: [
                { q: 'રૂમ નંબર કેવી રીતે ફાળવવામાં આવે છે?', a: 'બુકિંગ રૂમની શ્રેણી (એસી, નોન-એસી અથવા હોલ) મુજબ થાય છે. ચેક-ઇન સમયે અમારો સ્ટાફ સ્વચ્છ અને તૈયાર રૂમ ફાળવે છે.' },
                { q: 'ચેક-ઇન અને ચેક-આઉટનો સમય શું છે?', a: 'સામાન્ય ચેક-ઇન બપોરે ૧૨:૦૦ વાગ્યે (મથુરામાં ૧:૦૦ વાગ્યે) અને ચેક-આઉટ સવારે ૧૧:૦૦ વાગ્યે (વૃંદાવનમાં ૧૦:૦૦ વાગ્યે) છે. રિસેપ્શન ૨૪ કલાક ખુલ્લું રહે છે.' },
                { q: 'મફત નાસ્તાની ઓફર કેવી રીતે મળે?', a: 'ચેક-ઇનના ઓછામાં ઓછા ૩ મહિના પહેલાં બુકિંગ કરનાર મહેમાનોને રોકાણ દરમિયાન મફત નાસ્તો મળે છે.' },
                { q: 'શું મોટા પરિવારો અને યાત્રી સમૂહો માટે વ્યવસ્થા છે?', a: 'હા, ખાનગી એસી અને નોન-એસી રૂમ ઉપરાંત ૮ થી ૧૫ મહેમાનો માટે વિશાળ હોલ / ડોર્મિટરી ઉપલબ્ધ છે.' }
            ]
        },
        rooms: {
            eyebrow: '૩ સ્થળો · ૩ રૂમ શ્રેણીઓ',
            title: 'ત્રણ પવિત્ર સ્થળોએ રોકાણ કરો',
            subtitle: 'ગોકુળ, મથુરા અથવા વૃંદાવન પસંદ કરો, પછી એસી, નોન-એસી અથવા હોલ પસંદ કરો. ચેક-ઇન સમયે રૂમ ફાળવવામાં આવશે.',
            policyTitle: 'ફ્રન્ટ ડેસ્ક રૂમ ફાળવણી નીતિ.',
            policyBody: 'બુકિંગ શ્રેણી મુજબ થાય છે. આગમન પર સ્વચ્છ અને તૈયાર રૂમ નંબર આપવામાં આવે છે.',
            allLocations: 'બધા ૩ સ્થળો',
            clearFilter: 'ફિલ્ટર હટાવો',
            locationOf: 'સ્થળ',
            checkInLabel: 'ચેક-ઇન',
            checkOutLabel: 'ચેક-આઉટ',
            available: 'ઉપલબ્ધ',
            limited: 'મર્યાદિત',
            soldOut: 'ઉપલબ્ધ નથી',
            allocatedAtCheckIn: 'ચેક-ઇન પર સ્ટાફ દ્વારા રૂમ ફાળવણી',
            capacity: 'ક્ષમતા',
            bedType: 'બેડ પ્રકાર',
            perNight: '/ રાત્રિ',
            perBedNight: '/ બેડ / રાત્રિ',
            book: 'બુક કરો',
            categories: {
                ac: {
                    title: 'એસી રૂમ',
                    subtitle: 'એર-કન્ડિશન્ડ ડીલક્સ રૂમ',
                    capacity: '૨–૩ મહેમાનો સુધી',
                    bedType: 'કિંગ / ડબલ બેડ',
                    amenities: ['સ્પ્લિટ એર કન્ડિશનર', 'જોડાયેલ ખાનગી બાથરૂમ', 'મફત હાઇ-સ્પીડ વાઇ-ફાઇ', '૨૪/૭ ગરમ અને ઠંડું પાણી']
                },
                'non-ac': {
                    title: 'નોન-એસી રૂમ',
                    subtitle: 'સ્ટાન્ડર્ડ આરામદાયક રૂમ',
                    capacity: '૨ મહેમાનો સુધી',
                    bedType: 'ડબલ / ટ્વિન બેડ',
                    amenities: ['એર કૂલર અને પંખો', 'જોડાયેલ ખાનગી બાથરૂમ', 'મફત હાઇ-સ્પીડ વાઇ-ફાઇ', 'દૈનિક સફાઈ સેવા']
                },
                hall: {
                    title: 'હોલ / ડોર્મિટરી',
                    subtitle: 'વિશાળ ગ્રુપ હોલ',
                    capacity: '૮–૧૫ મહેમાનો સુધી',
                    bedType: 'બંક બેડ અને ગાદલા',
                    amenities: ['અલગ પથારી અને ઓશિકા', 'વ્યક્તિગત લોકર સુવિધા', 'મફત હાઇ-સ્પીડ વાઇ-ફાઇ', '૨૪/૭ સીસીટીવી સુરક્ષા']
                }
            }
        },
        contact: {
            eyebrow: 'સંપર્કમાં રહો',
            title: 'અમારા મેનેજમેન્ટનો સંપર્ક કરો',
            subtitle: 'બુકિંગ, પારિવારિક યાત્રા અને મંદિર પરિવહન માટે સીધા અમારા ગેસ્ટ હાઉસ મેનેજર સાથે વાત કરો.',
            ourGuidesBtn: 'અમારા ગાઇડ્સ',
            threeLocationsBtn: 'ત્રણ પવિત્ર સ્થળો',
            managerEyebrow: 'મેનેજર માહિતી',
            managerTitleDefault: 'ગેસ્ટ હાઉસ મેનેજર',
            managerNoteDefault: 'ગોકુળ, મથુરા અને વૃંદાવનમાં પરિવારના રોકાણ, ગ્રુપ હોલ બુકિંગ અથવા મંદિર પરિવહન માટે સીધો સંપર્ક કરો.',
            directPhone: 'સીધો ફોન',
            email: 'ઇમેઇલ',
            availability: 'ઉપલબ્ધતા',
            mainDeskAddress: 'મુખ્ય સરનામું',
            callManager: 'મેનેજરને કૉલ કરો',
            whatsapp: 'વોટ્સએપ',
            directions: 'દિશા-નિર્દેશ',
            sendMsgEyebrow: 'સંદેશ મોકલો',
            writeToDesk: 'અમારા ડેસ્કને લખો',
            writeSubtitle: 'ગ્રુપ રોકાણ કે મંદિર દર્શનની યોજના છે? અમને સંદેશ મૂકો, અમારા મેનેજર જવાબ આપશે.',
            yourName: 'તમારું નામ *',
            phoneNumber: 'ફોન નંબર *',
            locationLabel: 'સ્થળ',
            messageLabel: 'સંદેશ *',
            messagePlaceholder: 'ચેક-ઇન તારીખ, મહેમાનોની સંખ્યા અથવા કોઈ ખાસ વિનંતી લખો…',
            sendInquiry: 'સંદેશ મોકલો',
            inquiryPrepared: 'તમારો સંદેશ તૈયાર છે:',
            inquiryThankYou: 'આભાર. ઝડપી જવાબ માટે વોટ્સએપ દ્વારા મોકલો અથવા સીધો કૉલ કરો.',
            sendViaWhatsapp: 'વોટ્સએપ દ્વારા મોકલો',
            sendAnother: 'બીજો સંદેશ મોકલો',
            guidesEyebrow: 'સ્થાનિક યાત્રા નિષ્ણાતો',
            guidesTitle: 'અમારા ગાઇડ્સ',
            guidesSubtitle: 'ગોકુળ, મથુરા અને વૃંદાવનમાં મંદિર દર્શન અને બ્રજ પરિક્રમા માટે વિશ્વસનીય સ્થાનિક ગાઇડ્સ.',
            call: 'કૉલ કરો',
            frontDesksEyebrow: 'અમારા ફ્રન્ટ ડેસ્ક',
            frontDesksTitle: 'ત્રણ પવિત્ર સ્થળો'
        },
        login: {
            welcomeFrontDesk: 'ફ્રન્ટ ડેસ્ક પર ફરી સ્વાગત છે',
            joinBrand: 'એમબીએએમ શીતલા માતા ગેસ્ટ હાઉસમાં જોડાઓ',
            frontDeskSubtitle: 'ગોકુળ, મથુરા અને વૃંદાવનમાં બુકિંગ, રૂમ અને ચુકવણીનું સંચાલન કરો.',
            joinSubtitle: 'તમારા આગામી રોકાણ જોવા અને ઝડપી બુકિંગ માટે મહેમાન ખાતું બનાવો.',
            signIn: 'સાઇન ઇન',
            register: 'નોંધણી કરો',
            createAccount: 'ખાતું બનાવો',
            signInSubtitle: 'તમારો નોંધાયેલ ઇમેઇલ અથવા મોબાઇલ નંબર અને પાસવર્ડ દાખલ કરો.',
            registerSubtitle: 'એમબીએએમ શીતલા માતા ગેસ્ટ હાઉસમાં મહેમાન તરીકે નોંધણી કરો.',
            emailOrMobile: 'ઇમેઇલ અથવા મોબાઇલ નંબર',
            password: 'પાસવર્ડ',
            forgotPassword: 'પાસવર્ડ ભૂલી ગયા?',
            forgotHint: 'પાસવર્ડ રીસેટ કરવા માટે અમારા ફ્રન્ટ ડેસ્કનો સંપર્ક કરો.',
            signingIn: 'સાઇન ઇન થઈ રહ્યું છે…',
            needAccess: 'એક્સેસ જોઈએ છે? તમારા સુપર એડમિનને પૂછો.',
            firstName: 'પ્રથમ નામ *',
            lastName: 'અટક',
            emailAddress: 'ઇમેઇલ સરનામું *',
            mobileNumber: 'મોબાઇલ નંબર *',
            passwordMin: 'પાસવર્ડ (ઓછામાં ઓછા ૬ અક્ષરો) *',
            creatingAccount: 'ખાતું બની રહ્યું છે…',
            alreadyHaveAccount: 'શું તમારી પાસે પહેલેથી જ ખાતું છે?'
        },
        footer: {
            explore: 'જુઓ',
            locations: 'સ્થળો',
            contact: 'સંપર્ક',
            viewOnMap: 'નકશા પર જુઓ →'
        },
        booking: {
            backToRooms: 'રૂમ્સ પર પાછા જાઓ',
            completeBooking: 'તમારું બુકિંગ પૂર્ણ કરો',
            stayDetails: 'રોકાણની વિગતો',
            guestDetails: 'મહેમાનની માહિતી',
            paymentSummary: 'ચુકવણી સારાંશ',
            confirmPay: 'પુષ્ટિ કરો અને ચૂકવો',
            payAtHotel: 'બુક કરો અને હોટેલમાં ચૂકવો',
            totalAmount: 'કુલ રકમ',
            nights: 'રાત્રિ'
        },
        guestDashboard: {
            title: 'મારા બુકિંગ',
            subtitle: 'ગોકુળ, મથુરા અને વૃંદાવનમાં તમારા રોકાણ જુઓ અને સંચાલિત કરો.',
            allBookings: 'બધા',
            currentStay: 'હાલનું રોકાણ',
            upcoming: 'આગામી',
            pastStays: 'ભૂતકાળના',
            cancelled: 'રદ થયેલ',
            bookNewRoom: 'નવો રૂમ બુક કરો',
            noBookings: 'તમે હજી સુધી કોઈ રૂમ બુક કર્યો નથી.'
        }
    },

    he: {
        brand: {
            name: 'בית הארחה MBAM שיתלה מאטה',
            tagline: 'גוקול · מתורה · ורינדאוון',
            announcement: 'ארוחת בוקר חינם בהזמנה 3 חודשים לפני הצ׳ק-אין',
            footerSummary: 'אירוח שליו בגוקול, מתורה וורינדאוון. מספר החדר מוקצה בעת הצ׳ק-אין על ידי הצוות שלנו.',
            poweredBy: 'מופעל על ידי אירוח MBAM שיתלה מאטה',
            allRights: 'כל הזכויות שמורות.'
        },
        nav: {
            home: 'דף הבית',
            ourProperties: 'המתחמים שלנו',
            rooms: 'חדרים',
            contact: 'צור קשר',
            myBookings: 'ההזמנות שלי',
            admin: 'ניהול',
            login: 'התחברות',
            logout: 'התנתקות',
            bookNow: 'הזמן עכשיו',
            call: 'התקשר',
            language: 'שפה'
        },
        search: {
            location: 'מיקום',
            allLocations: 'כל 3 המיקומים',
            gokul: 'גוקול',
            mathura: 'מתורה',
            vrindavan: 'ורינדאוון',
            checkIn: 'צ׳ק-אין',
            checkOut: 'צ׳ק-אאוט',
            guests: 'אורחים',
            guestSingular: 'אורח',
            guestPlural: 'אורחים',
            roomType: 'סוג חדר',
            anyCategory: 'כל קטגוריה',
            acRoom: 'חדר ממוזג',
            nonAcRoom: 'חדר ללא מיזוג',
            hallDorm: 'אולם / מעונות',
            checkAvailability: 'בדוק זמינות'
        },
        home: {
            heroEyebrow: 'אירוח בלב אזור בראג׳',
            heroTitle: 'מנוחה שלווה, קרוב למקדשים',
            heroSubtitle: 'חדרים נקיים ונוחים ואירוח חם בגוקול, מתורה וורינדאוון.',
            offersTitle: 'הטבות להזמנה ישירה',
            offer1: 'ארוחת בוקר חינם להזמנות מוקדמות',
            offer2: 'הסעה חינם למקדשים המקומיים',
            callToBook: 'התקשר להזמנה',
            whyEyebrow: 'למה להתארח אצלנו',
            whyTitle: 'שהייה פשוטה ושלווה',
            highlights: [
                { title: 'חדרים נוחים', description: 'חדרים ממוזגים, רגילים ואולמות לקבוצות, נקיים ושקטים למנוחה מושלמת.' },
                { title: 'מיקום מרכזי', description: 'צעדים ספורים מגדות היאמונה הקדושות ומהמקדשים המרכזיים של בראג׳.' },
                { title: 'שירות חם', description: 'דלפק קבלה 24/7 והסעות למקדשים למשפחות ולמבקרים.' }
            ],
            propertiesEyebrow: 'המתחמים שלנו',
            propertiesTitle: 'שלושה מיקומים קדושים',
            viewAllRooms: 'צפה בכל החדרים',
            viewRooms: 'צפה בחדרים',
            testimonialsEyebrow: 'דברי אורחים',
            testimonialsTitle: 'מה אומרים האורחים שלנו',
            testimonials: [
                { quote: 'חדרים נקיים ושהייה שלווה מאוד, מרחק הליכה קצר מהגדות.', name: 'ביקורת אורח', city: 'גוקול' },
                { quote: 'הצוות ארגן למשפחתנו הסעה למקדשים. הרגשנו כמו בבית.', name: 'ביקורת אורח', city: 'מתורה' },
                { quote: 'פשוט, רגוע ונקי להפליא. מושלם למסע רוחני.', name: 'ביקורת אורח', city: 'ורינדאוון' }
            ],
            nearbyEyebrow: 'מקדשים ואתרים בקרבת מקום',
            nearbyTitle: 'דקות ספורות מביקור קדוש',
            nearbySubtitle: 'כל בית הארחה ממוקם קרוב למקדשים ולגדות המרכזיים בגוקול, מתורה וורינדאוון.',
            easyAccess: 'גישה נוחה בריקשה חשמלית ובהסעה',
            nearbySpots: [
                { city: 'גוקול', name: 'מקדש שיתלה מאטה וגדות היאמונה', distance: '5 דקות הליכה', note: 'תפילת בוקר שקטה וטקס אארטי בערב לאורך הנהר.' },
                { city: 'גוקול', name: 'ראמן רטי וצ׳אורסי קמבה', distance: '10 דקות נסיעה', note: 'חצר חול קדושה ומקדש עמודים עתיק במהאוואן.' },
                { city: 'מתורה', name: 'שרי קרישנה ג׳אנמבהומי', distance: '10 דקות נסיעה', note: 'מתחם המקדש המקודש בלב מתורה.' },
                { city: 'מתורה', name: 'מקדש דווארקדיש וגדת וישראם', distance: '12 דקות נסיעה', note: 'גדת נהר היסטורית וחגיגות מקדש מרהיבות.' },
                { city: 'ורינדאוון', name: 'מקדש באנקה ביהארי', distance: '5 דקות הליכה', note: 'מקדש אהוב השוכן בסמטאות השלוות של ורינדאוון העתיקה.' },
                { city: 'ורינדאוון', name: 'פרם מנדיר ואיסקון ורינדאוון', distance: '7 דקות נסיעה', note: 'מקדש שיש לבן מואר ושירת קירטן שלווה בערב.' }
            ],
            faqEyebrow: 'טוב לדעת',
            faqTitle: 'שאלות נפוצות',
            faqs: [
                { q: 'כיצד מוקצה מספר החדר?', a: 'ההזמנה מאושרת לפי קטגוריית החדר (ממוזג, ללא מיזוג או אולם) במיקום שבחרתם. דלפק הקבלה מקצה את מספר החדר המדויק בעת הצ׳ק-אין כדי שכל חדר יהיה רענן ומוכן.' },
                { q: 'מהן שעות הצ׳ק-אין והצ׳ק-אאוט?', a: 'צ׳ק-אין רגיל בשעה 12:00 (13:00 במתורה) וצ׳ק-אאוט ב-11:00 (10:00 בורינדאוון). דלפק הקבלה פתוח 24 שעות להגעות מאוחרות.' },
                { q: 'כיצד מקבלים את הטבת ארוחת הבוקר החינמית?', a: 'אורחים המזמינים לפחות 3 חודשים לפני תאריך הצ׳ק-אין נהנים מארוחת בוקר ללא עלות במהלך שהותם.' },
                { q: 'האם ניתן לארח משפחות גדולות וקבוצות?', a: 'כן. בנוסף לחדרים פרטיים ממוזגים וללא מיזוג, בכל מיקום קיים אולם / מעונות מרווח המתאים ל-8 עד 15 אורחים.' }
            ]
        },
        rooms: {
            eyebrow: '3 מיקומים · 3 קטגוריות חדרים',
            title: 'התארחו בשלושה מיקומים קדושים',
            subtitle: 'בחרו בגוקול, מתורה או ורינדאוון, ולאחר מכן בחרו חדר ממוזג, ללא מיזוג או אולם. החדר יוקצה בעת הצ׳ק-אין.',
            policyTitle: 'מדיניות הקצאת חדרים בקבלה.',
            policyBody: 'ההזמנה נעשית לפי קטגוריה. מספר החדר המדויק ניתן בהגעה כדי להבטיח חדר נקי ומוכן.',
            allLocations: 'כל 3 המיקומים',
            clearFilter: 'נקה סינון',
            locationOf: 'מיקום',
            checkInLabel: 'צ׳ק-אין',
            checkOutLabel: 'צ׳ק-אאוט',
            available: 'זמין',
            limited: 'מוגבל',
            soldOut: 'אזל',
            allocatedAtCheckIn: 'החדר מוקצה בצ׳ק-אין על ידי הצוות',
            capacity: 'תפוסה',
            bedType: 'סוג מיטה',
            perNight: '/ לילה',
            perBedNight: '/ מיטה / לילה',
            book: 'הזמן',
            categories: {
                ac: {
                    title: 'חדר ממוזג',
                    subtitle: 'חדר דלקס עם מיזוג אוויר',
                    capacity: 'עד 2–3 אורחים',
                    bedType: 'קינג / זוגית',
                    amenities: ['מזגן מפוצל', 'חדר רחצה פרטי צמוד', 'אינטרנט אלחוטי מהיר חינם', 'מים חמים וקרים 24/7']
                },
                'non-ac': {
                    title: 'חדר ללא מיזוג',
                    subtitle: 'חדר נוח סטנדרטי',
                    capacity: 'עד 2 אורחים',
                    bedType: 'זוגית / שתי מיטות',
                    amenities: ['מצנן אוויר ומאוורר', 'חדר רחצה פרטי צמוד', 'אינטרנט אלחוטי מהיר חינם', 'ניקיון יומי']
                },
                hall: {
                    title: 'אולם / מעונות',
                    subtitle: 'אולם קבוצתי מרווח',
                    capacity: 'עד 8–15 אורחים',
                    bedType: 'מיטות קומתיים ומזרנים',
                    amenities: ['מצעים וכריות אישיים', 'תאי אחסון אישיים', 'אינטרנט אלחוטי מהיר חינם', 'אבטחת מצלמות 24/7']
                }
            }
        },
        contact: {
            eyebrow: 'צרו קשר',
            title: 'דברו עם ההנהלה שלנו',
            subtitle: 'שוחחו ישירות עם מנהל בית ההארחה או דלפק הקבלה להזמנות, טיולי משפחות והסעות למקדשים.',
            ourGuidesBtn: 'המדריכים שלנו',
            threeLocationsBtn: 'שלושה מיקומים קדושים',
            managerEyebrow: 'פרטי המנהל',
            managerTitleDefault: 'מנהל בית ההארחה',
            managerNoteDefault: 'פנו אלינו ישירות לשהייה משפחתית, הזמנת אולמות לקבוצות, צ׳ק-אין מוקדם או הסעות למקדשים בגוקול, מתורה וורינדאוון.',
            directPhone: 'טלפון ישיר',
            email: 'אימייל',
            availability: 'שעות זמינות',
            mainDeskAddress: 'כתובת הדלפק הראשי',
            callManager: 'התקשר למנהל',
            whatsapp: 'וואטסאפ',
            directions: 'הוראות הגעה',
            sendMsgEyebrow: 'שלחו הודעה',
            writeToDesk: 'כתבו לדלפק שלנו',
            writeSubtitle: 'מתכננים שהייה קבוצתית או ביקור במקדשים? השאירו הודעה והמנהל שלנו יחזור אליכם.',
            yourName: 'שמכם *',
            phoneNumber: 'מספר טלפון *',
            locationLabel: 'מיקום',
            messageLabel: 'הודעה *',
            messagePlaceholder: 'תאריכי צ׳ק-אין, מספר אורחים או בקשות מיוחדות…',
            sendInquiry: 'שלח פנייה',
            inquiryPrepared: 'הפנייה מוכנה עבור',
            inquiryThankYou: 'תודה רבה. למענה המהיר ביותר ניתן לשלוח את ההודעה ישירות בוואטסאפ או להתקשר.',
            sendViaWhatsapp: 'שלח בוואטסאפ',
            sendAnother: 'שלח פנייה נוספת',
            guidesEyebrow: 'מומחי תיירות ומקדשים מקומיים',
            guidesTitle: 'המדריכים שלנו',
            guidesSubtitle: 'מדריכים מקומיים אמינים לביקור במקדשים, סיורי בראג׳ ומורשת בגוקול, מתורה וורינדאוון.',
            call: 'התקשר',
            frontDesksEyebrow: 'דלפקי הקבלה שלנו',
            frontDesksTitle: 'שלושה מיקומים קדושים'
        },
        login: {
            welcomeFrontDesk: 'ברוכים השבים לדלפק הקבלה',
            joinBrand: 'הצטרפו לבית הארחה MBAM שיתלה מאטה',
            frontDeskSubtitle: 'נהלו הזמנות, חדרים ותשלומים בגוקול, מתורה וורינדאוון.',
            joinSubtitle: 'צרו חשבון אורח לצפייה בהזמנות קרובות, הורדת קבלות והזמנה מהירה יותר.',
            signIn: 'התחברות',
            register: 'הרשמה',
            createAccount: 'צור חשבון',
            signInSubtitle: 'הזינו את האימייל או מספר הטלפון הרשומים והסיסמה.',
            registerSubtitle: 'הירשמו כאורחים בבית הארחה MBAM שיתלה מאטה.',
            emailOrMobile: 'אימייל או מספר נייד',
            password: 'סיסמה',
            forgotPassword: 'שכחת סיסמה?',
            forgotHint: 'לאיפוס סיסמה אנא פנו לדלפק הקבלה שלנו.',
            signingIn: 'מתחבר…',
            needAccess: 'צריכים גישה? פנו למנהל הראשי של המתחם.',
            firstName: 'שם פרטי *',
            lastName: 'שם משפחה',
            emailAddress: 'כתובת אימייל *',
            mobileNumber: 'מספר נייד *',
            passwordMin: 'סיסמה (מינימום 6 תווים) *',
            creatingAccount: 'יוצר חשבון…',
            alreadyHaveAccount: 'כבר יש לכם חשבון?'
        },
        footer: {
            explore: 'ניווט',
            locations: 'מיקומים',
            contact: 'צור קשר',
            viewOnMap: 'צפה במפה ←'
        },
        booking: {
            backToRooms: 'חזרה לחדרים',
            completeBooking: 'השלמת ההזמנה',
            stayDetails: 'פרטי השהייה',
            guestDetails: 'פרטי האורח',
            paymentSummary: 'סיכום תשלום',
            confirmPay: 'אשר ושלם',
            payAtHotel: 'הזמן ושלם במלון',
            totalAmount: 'סכום כולל',
            nights: 'לילות'
        },
        guestDashboard: {
            title: 'ההזמנות שלי',
            subtitle: 'צפו ונהלו את ההזמנות שלכם בגוקול, מתורה וורינדאוון.',
            allBookings: 'הכל',
            currentStay: 'שהייה נוכחית',
            upcoming: 'קרובות',
            pastStays: 'קודמות',
            cancelled: 'מבוטלות',
            bookNewRoom: 'הזמן חדר חדש',
            noBookings: 'עדיין לא הזמנתם חדרים.'
        }
    }
};
