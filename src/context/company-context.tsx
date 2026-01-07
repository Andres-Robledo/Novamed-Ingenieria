'use client';

import { createContext, useState, ReactNode, useEffect, useCallback } from 'react';

type CompanyInfo = {
  name: string;
  logo: string | null;
};

type CompanyContextType = {
  companyName: string;
  companyLogo: string | null;
  setCompanyInfo: (info: { name: string; logo: string | null }) => void;
};

const defaultCompanyInfo: CompanyInfo = {
  name: 'Mi Empresa',
  logo: null,
};

export const CompanyContext = createContext<CompanyContextType>({
  companyName: defaultCompanyInfo.name,
  companyLogo: defaultCompanyInfo.logo,
  setCompanyInfo: () => {},
});

export function CompanyProvider({ children }: { children: ReactNode }) {
  const [companyInfo, setCompanyInfoState] = useState<CompanyInfo>(defaultCompanyInfo);

  // Load state from localStorage on initial client-side render
  useEffect(() => {
    try {
      const item = window.localStorage.getItem('company-profile');
      if (item) {
        setCompanyInfoState(JSON.parse(item));
      }
    } catch (error) {
      console.error('Failed to load company info from localStorage', error);
    }
  }, []);

  // Save state to localStorage whenever it changes
  useEffect(() => {
    // Do not save the default state on the initial server render or if it hasn't changed from default
    if (JSON.stringify(companyInfo) !== JSON.stringify(defaultCompanyInfo)) {
        try {
            window.localStorage.setItem('company-profile', JSON.stringify(companyInfo));
        } catch (error) {
            console.error('Failed to save company info to localStorage', error);
        }
    }
  }, [companyInfo]);
  
  const setCompanyInfo = useCallback((newInfo: { name: string; logo: string | null }) => {
    setCompanyInfoState({ name: newInfo.name, logo: newInfo.logo });
  }, []);

  return (
    <CompanyContext.Provider value={{ ...companyInfo, companyName: companyInfo.name, companyLogo: companyInfo.logo, setCompanyInfo }}>
      {children}
    </CompanyContext.Provider>
  );
}
