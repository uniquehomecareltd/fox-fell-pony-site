import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/dashboard";
import Ponies from "@/pages/ponies";
import PonyDetail from "@/pages/pony-detail";
import Riders from "@/pages/riders";
import RiderDetail from "@/pages/rider-detail";
import Dressage from "@/pages/dressage";
import Showing from "@/pages/showing";
import Bridleways from "@/pages/bridleways";
import Health from "@/pages/health";
import Activities from "@/pages/activities";
import Schooling from "@/pages/schooling";
import Diary from "@/pages/diary";
import Feeding from "@/pages/feeding";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/ponies" component={Ponies} />
      <Route path="/ponies/:id" component={PonyDetail} />
      <Route path="/riders" component={Riders} />
      <Route path="/riders/:id" component={RiderDetail} />
      <Route path="/dressage" component={Dressage} />
      <Route path="/showing" component={Showing} />
      <Route path="/bridleways" component={Bridleways} />
      <Route path="/health" component={Health} />
      <Route path="/activities" component={Activities} />
      <Route path="/schooling" component={Schooling} />
      <Route path="/diary" component={Diary} />
      <Route path="/feeding" component={Feeding} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
        <Sonner />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
