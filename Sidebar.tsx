import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import NotFound from '@/pages/not-found';
import { Route, Switch, Router as WouterRouter } from 'wouter';
import { FilterProvider } from '@/context/FilterContext';

// Import Pages
import ExecutiveDashboard from '@/pages/ExecutiveDashboard';
import ProductionDashboard from '@/pages/ProductionDashboard';
import QualityDashboard from '@/pages/QualityDashboard';
import MachinePerformance from '@/pages/MachinePerformance';
import InventoryDashboard from '@/pages/InventoryDashboard';
import Insights from '@/pages/Insights';
import Documentation from '@/pages/Documentation';
import DataDownload from '@/pages/DataDownload';

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/" component={ExecutiveDashboard} />
      <Route path="/production" component={ProductionDashboard} />
      <Route path="/quality" component={QualityDashboard} />
      <Route path="/machines" component={MachinePerformance} />
      <Route path="/inventory" component={InventoryDashboard} />
      <Route path="/insights" component={Insights} />
      <Route path="/docs" component={Documentation} />
      <Route path="/data" component={DataDownload} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <FilterProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
            <Router />
          </WouterRouter>
          <Toaster />
        </FilterProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
