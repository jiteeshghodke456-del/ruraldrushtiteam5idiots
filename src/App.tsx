import { HashRouter, Routes, Route } from 'react-router-dom';
import { I18nProvider } from './i18n/i18n';
import { StoreProvider } from './lib/store';
import { Layout } from './components/Layout';
import { Landing } from './views/Landing';
import { OfficerDashboard } from './views/officer/OfficerDashboard';
import { EnterpriseDetail } from './views/officer/EnterpriseDetail';
import { EntrepreneurApp } from './views/entrepreneur/EntrepreneurApp';
import { DataEntry } from './views/entrepreneur/DataEntry';
import { Onboarding } from './views/entrepreneur/Onboarding';
import { HQView } from './views/HQView';

export function App() {
  return (
    <I18nProvider>
      <StoreProvider>
        <HashRouter>
          <Routes>
            <Route element={<Layout />}>
              <Route path="/" element={<Landing />} />
              <Route path="/officer" element={<OfficerDashboard />} />
              <Route path="/officer/:id" element={<EnterpriseDetail />} />
              <Route path="/hq" element={<HQView />} />
              <Route path="/me" element={<EntrepreneurApp />} />
              <Route path="/me/entry" element={<DataEntry />} />
              <Route path="/onboard" element={<Onboarding />} />
            </Route>
          </Routes>
        </HashRouter>
      </StoreProvider>
    </I18nProvider>
  );
}
