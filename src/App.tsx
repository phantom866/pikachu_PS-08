import { useState } from 'react';
import LandingPage from './components/LandingPage';
import DashboardLayout from './components/DashboardLayout';

function App() {
  const [hasLaunched, setHasLaunched] = useState(false);

  return (
    <div className="w-screen h-screen bg-space-dark text-white overflow-hidden">
      {hasLaunched ? (
        <DashboardLayout />
      ) : (
        <LandingPage onLaunch={() => setHasLaunched(true)} />
      )}
    </div>
  );
}

export default App;
