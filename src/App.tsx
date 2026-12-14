import { useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { HomePage } from './pages/HomePage';
import { PlotPage } from './pages/PlotPage';
import { ConversionPage } from './pages/ConversionPage';
import { FreeTestosteronePage } from './pages/FreeTestosteronePage';
import { DeficitPage } from './pages/DeficitPage';
import { NotFoundPage } from './pages/NotFoundPage';

const TITLES: Record<string, string> = {
  '/': 'Steroid Cycle Planner',
  '/plot': 'Plot Your Cycle',
  '/testosterone-conversion-tool': 'Testosterone Unit Conversion Tool',
  '/free-testosterone-calculator': 'Free & Bioavailable Testosterone Calculator',
  '/deficit-calculator': 'TDEE Deficit Calculator for Fat Loss',
};

function TitleSync() {
  const { pathname } = useLocation();
  useEffect(() => {
    document.title = TITLES[pathname] ?? 'Steroid Cycle Planner';
  }, [pathname]);
  return null;
}

export function App() {
  return (
    <>
      <TitleSync />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/plot" element={<PlotPage />} />
        <Route path="/testosterone-conversion-tool" element={<ConversionPage />} />
        <Route path="/free-testosterone-calculator" element={<FreeTestosteronePage />} />
        <Route path="/deficit-calculator" element={<DeficitPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  );
}
