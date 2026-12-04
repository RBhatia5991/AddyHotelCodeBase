import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { LANGUAGES, TRANSLATIONS, type Language, type TranslationDict } from './translations';

const STORAGE_KEY = 'site_language';

interface LanguageContextValue {
    language: Language;
    setLanguage: (lang: Language) => void;
    t: TranslationDict;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

const isValidLanguage = (val: string | null): val is Language =>
    val === 'en' || val === 'hi' || val === 'mr' || val === 'gu' || val === 'he';

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [language, setLanguageState] = useState<Language>(() => {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);
            return isValidLanguage(saved) ? saved : 'en';
        } catch {
            return 'en';
        }
    });

    useEffect(() => {
        document.documentElement.lang = language;
        document.documentElement.dir = language === 'he' ? 'rtl' : 'ltr';
        try {
            localStorage.setItem(STORAGE_KEY, language);
        } catch {
            // Ignore storage restrictions
        }
    }, [language]);

    const value = useMemo<LanguageContextValue>(
        () => ({
            language,
            setLanguage: setLanguageState,
            t: TRANSLATIONS[language]
        }),
        [language]
    );

    return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

export const useLanguage = (): LanguageContextValue => {
    const ctx = useContext(LanguageContext);
    if (!ctx) {
        return {
            language: 'en',
            setLanguage: () => {},
            t: TRANSLATIONS.en
        };
    }
    return ctx;
};

export { LANGUAGES, type Language };
