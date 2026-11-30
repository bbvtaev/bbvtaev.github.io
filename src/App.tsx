import { useMemo, useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import SeasonEffect from './SeasonEffect';
import { getCurrentSeason } from './season';
import { SiteLayout } from './components/Site';
import { Home } from './pages/Home/Home';
import { NotFound } from './pages/NotFound/NotFound';

function App() {
  const season = useMemo(() => getCurrentSeason(), []);
  const [effectOn, setEffectOn] = useState(false);

  return (
    <BrowserRouter>
      <SeasonEffect isVisible={effectOn} type={season} />
      <SiteLayout season={season} effectOn={effectOn} onToggleEffect={() => setEffectOn((v) => !v)}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </SiteLayout>
    </BrowserRouter>
  );
}

export default App;
