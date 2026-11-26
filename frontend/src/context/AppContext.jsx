import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { content } from "@/i18n/content";

const LanguageContext = createContext(null);
const QuoteContext = createContext(null);

export const LanguageProvider = ({ children }) => {
  const [lang, setLang] = useState(() => {
    const saved = localStorage.getItem("ew-lang");
    if (saved === "de" || saved === "en") return saved;
    return navigator.language?.toLowerCase().startsWith("en") ? "en" : "de";
  });

  useEffect(() => {
    localStorage.setItem("ew-lang", lang);
    document.documentElement.lang = lang;
  }, [lang]);

  const value = useMemo(
    () => ({ lang, setLang, t: content[lang] }),
    [lang]
  );

  return (
    <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
  );
};

export const QuoteProvider = ({ children }) => {
  const [quoteOpen, setQuoteOpen] = useState(false);
  const [quotePreset, setQuotePreset] = useState(null);
  const value = useMemo(
    () => ({
      quoteOpen,
      quotePreset,
      openQuote: (preset = null) => {
        setQuotePreset(preset);
        setQuoteOpen(true);
      },
      closeQuote: () => setQuoteOpen(false),
    }),
    [quoteOpen, quotePreset]
  );
  return <QuoteContext.Provider value={value}>{children}</QuoteContext.Provider>;
};

export const useLanguage = () => useContext(LanguageContext);
export const useQuote = () => useContext(QuoteContext);
