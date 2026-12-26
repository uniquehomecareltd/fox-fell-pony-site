import { Shell } from "@/components/layout/shell";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  useGetDashboardSummary, 
  useGetPopularPonies,
  useListHealthRecords,
  useListPonies
} from "@workspace/api-client-react";
import { Badge } from "@/components/ui/badge";
import { Users, Leaf, ArrowRight, HeartPulse, Stethoscope, Scissors, Syringe, ShieldAlert, Activity } from "lucide-react";
import { format, parseISO, differenceInDays } from "date-fns";
import heroPony from "/hero-pony.jpg";

const careTypeConfig: Record<string, { color: string; icon: typeof Activity }> = {
  vet: { color: "bg-red-100 text-red-800 border-red-200", icon: Stethoscope },
  farrier: { color: "bg-blue-100 text-blue-800 border-blue-200", icon: Scissors },
  vaccination: { color: "bg-green-100 text-green-800 border-green-200", icon: Syringe },
  worming: { color: "bg-purple-100 text-purple-800 border-purple-200", icon: ShieldAlert },
  dental: { color: "bg-orange-100 text-orange-800 border-orange-200", icon: Activity },
  weight_check: { color: "bg-slate-100 text-slate-800 border-slate-200", icon: Activity },
  other: { color: "bg-gray-100 text-gray-800 border-gray-200", icon: Activity },
};

function careDueStatus(nextDueDate: string, today: Date) {
  const daysTo = differenceInDays(parseISO(nextDueDate), today);
  if (daysTo < 0) return { label: "Overdue", className: "bg-red-100 text-red-800 border-red-200" };
  return { label: "Due soon", className: "bg-amber-100 text-amber-800 border-amber-200" };
}

export default function Dashboard() {
  const { data: summary, isLoading: loadingSummary } = useGetDashboardSummary();
  const { data: popular, isLoading: loadingPopular } = useGetPopularPonies();
  const { data: healthRecords, isLoading: loadingHealth } = useListHealthRecords();
  const { data: ponies } = useListPonies();

  const today = new Date();
  const ponyNames = new Map((ponies ?? []).map((p) => [p.id, p.name]));
  const careDue = (healthRecords ?? [])
    .filter((r) => r.nextDueDate && differenceInDays(parseISO(r.nextDueDate), today) <= 14)
    .sort((a, b) => parseISO(a.nextDueDate!).getTime() - parseISO(b.nextDueDate!).getTime());

  return (
    <Shell>
      <div className="space-y-8">
        <div className="relative rounded-xl overflow-hidden shadow-md mb-2">
          <img
            src={heroPony}
            alt="Fox Fell Fell Pony"
            className="w-full h-56 object-cover object-center"
            style={{ objectPosition: "50% 35%" }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
          <div className="absolute bottom-0 left-0 p-6">
            <h1 className="text-3xl font-serif font-bold text-white tracking-tight drop-shadow">Yard Overview</h1>
            <p className="text-white/80 mt-1 text-sm drop-shadow">Today's snapshot of the fell yard.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <StatsCard 
            title="Active Ponies" 
            value={loadingSummary ? null : `${summary?.availablePonies} / ${summary?.totalPonies}`} 
            icon={Leaf} 
            description="Available to ride"
          />
          <StatsCard 
            title="Registered Riders" 
            value={loadingSummary ? null : summary?.totalRiders ?? 0} 
            icon={Users} 
            description="Yard members"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-serif font-semibold text-primary flex items-center gap-2">
                <HeartPulse className="h-5 w-5 text-secondary" />
                Care Due
              </h2>
              <Link href="/health" className="text-sm font-medium text-secondary hover:text-secondary/80 flex items-center">
                Health <ArrowRight className="ml-1 h-4 w-4" />
              </Link>
            </div>

            <Card className="border-border shadow-sm overflow-hidden bg-card/50">
              <div className="divide-y divide-border">
                {loadingHealth ? (
                  Array(2).fill(0).map((_, i) => (
                    <div key={i} className="p-4 flex items-center space-x-4">
                      <Skeleton className="h-10 w-10 rounded-full" />
                      <div className="space-y-2">
                        <Skeleton className="h-4 w-[120px]" />
                        <Skeleton className="h-3 w-[80px]" />
                      </div>
                    </div>
                  ))
                ) : careDue.length === 0 ? (
                  <div className="p-6 text-center text-muted-foreground flex flex-col items-center justify-center">
                    <HeartPulse className="h-8 w-8 mb-3 opacity-20" />
                    <p className="text-sm">No care due in the next two weeks.</p>
                  </div>
                ) : (
                  careDue.map((record) => {
                    const config = careTypeConfig[record.type] ?? careTypeConfig.other;
                    const Icon = config.icon;
                    const status = careDueStatus(record.nextDueDate!, today);
                    return (
                      <Link
                        key={record.id}
                        href={`/ponies/${record.ponyId}`}
                        className="p-4 flex items-center justify-between hover:bg-muted/30 transition-colors group block"
                      >
                        <div className="flex items-center gap-3">
                          <div className={`h-10 w-10 rounded-full flex items-center justify-center border shrink-0 ${config.color}`}>
                            <Icon className="h-4 w-4" />
                          </div>
                          <div>
                            <p className="font-medium text-sm text-foreground group-hover:text-primary transition-colors">
                              {ponyNames.get(record.ponyId) ?? "Pony"}
                            </p>
                            <div className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                              <span className="capitalize">{record.type.replace('_', ' ')}</span>
                              <span className="w-1 h-1 rounded-full bg-border"></span>
                              <span>{format(parseISO(record.nextDueDate!), 'MMM do')}</span>
                            </div>
                          </div>
                        </div>
                        <Badge variant="outline" className={status.className}>{status.label}</Badge>
                      </Link>
                    );
                  })
                )}
              </div>
            </Card>

            <h2 className="text-xl font-serif font-semibold text-primary">The Ponies</h2>
            <Card className="border-border shadow-sm overflow-hidden bg-card/50">
              <div className="divide-y divide-border">
                {loadingPopular ? (
                  Array(2).fill(0).map((_, i) => (
                    <div key={i} className="p-4 flex items-center space-x-4">
                      <Skeleton className="h-12 w-12 rounded-md" />
                      <div className="space-y-2">
                        <Skeleton className="h-4 w-[100px]" />
                        <Skeleton className="h-3 w-[60px]" />
                      </div>
                    </div>
                  ))
                ) : popular?.length === 0 ? (
                  <div className="p-6 text-center text-muted-foreground">
                    <p>No ponies yet.</p>
                  </div>
                ) : (
                  popular?.map((stat) => (
                    <Link key={stat.pony.id} href={`/ponies/${stat.pony.id}`} className="p-4 flex items-center justify-between hover:bg-muted/30 transition-colors group block">
                      <div className="flex items-center gap-4">
                        <div className="h-12 w-12 rounded-md bg-muted overflow-hidden border border-border">
                          {stat.pony.imageUrl ? (
                            <img src={stat.pony.imageUrl} alt={stat.pony.name} className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500" />
                          ) : (
                            <div className="h-full w-full flex items-center justify-center bg-primary/5 text-primary">
                              <Leaf className="h-6 w-6 opacity-50" />
                            </div>
                          )}
                        </div>
                        <div>
                          <p className="font-medium text-foreground group-hover:text-primary transition-colors">{stat.pony.name}</p>
                          <p className="text-sm text-muted-foreground">{stat.pony.breed}</p>
                        </div>
                      </div>
                      <ArrowRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-all" />
                    </Link>
                  ))
                )}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </Shell>
  );
}

function StatsCard({ title, value, icon: Icon, description }: { title: string, value: string | number | null, icon: any, description: string }) {
  return (
    <Card className="border-border shadow-sm bg-card hover:border-primary/20 transition-colors overflow-hidden relative group">
      <div className="absolute right-0 top-0 opacity-5 pointer-events-none transform translate-x-1/4 -translate-y-1/4 group-hover:scale-110 transition-transform duration-700">
        <Icon className="h-32 w-32" />
      </div>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <Icon className="h-4 w-4 text-secondary" />
      </CardHeader>
      <CardContent>
        {value === null ? (
          <Skeleton className="h-8 w-[100px] mt-1" />
        ) : (
          <div className="text-2xl font-serif font-bold text-foreground">{value}</div>
        )}
        <p className="text-xs text-muted-foreground mt-1">
          {description}
        </p>
      </CardContent>
    </Card>
  );
}
