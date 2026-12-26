import { Shell } from "@/components/layout/shell";
import { useListPonies } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Leaf, Sun, Moon, Wheat, FlaskConical } from "lucide-react";
import defaultPonyImg from "../assets/images/default-pony.png";

function FeedRow({ icon: Icon, label, value }: { icon: typeof Sun; label: string; value?: string | null }) {
  return (
    <div className="flex items-start gap-3 py-3 border-b border-border/50 last:border-0">
      <div className="h-7 w-7 rounded-md bg-primary/5 flex items-center justify-center shrink-0 mt-0.5">
        <Icon className="h-4 w-4 text-primary/70" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-0.5">{label}</p>
        <p className="text-sm text-foreground leading-snug">
          {value?.trim() || <span className="text-muted-foreground italic">Not set</span>}
        </p>
      </div>
    </div>
  );
}

export default function Feeding() {
  const { data: ponies, isLoading } = useListPonies();

  const hasFeedingInfo = (pony: typeof ponies extends (infer T)[] | undefined ? T : never) =>
    pony && (pony.feedMorning || pony.feedEvening || pony.feedHay || pony.feedSupplements);

  return (
    <Shell>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-serif font-bold text-primary tracking-tight">Feeding Guide</h1>
          <p className="text-muted-foreground mt-1">What each pony eats — for anyone looking after the yard.</p>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-64 w-full rounded-lg" />)}
          </div>
        ) : !ponies?.length ? (
          <p className="text-muted-foreground text-center py-12">No ponies in the yard yet.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {ponies.map(pony => (
              <Card key={pony.id} className="border-border shadow-sm overflow-hidden">
                <div className="flex items-center gap-4 p-5 border-b border-border bg-card/50">
                  <div className="h-14 w-14 rounded-md overflow-hidden border border-border shrink-0">
                    {pony.imageUrl ? (
                      <img src={pony.imageUrl} alt={pony.name} className="h-full w-full object-cover" />
                    ) : (
                      <div className="h-full w-full flex items-center justify-center bg-primary/5">
                        <Leaf className="h-6 w-6 text-primary/30" />
                      </div>
                    )}
                  </div>
                  <div>
                    <h2 className="text-xl font-serif font-bold text-primary">{pony.name}</h2>
                    <p className="text-sm text-muted-foreground">{pony.breed} · {pony.color}</p>
                  </div>
                </div>
                <CardContent className="p-5">
                  {!hasFeedingInfo(pony) ? (
                    <p className="text-sm text-muted-foreground italic text-center py-4">
                      No feeding routine set yet — edit {pony.name}'s profile to add one.
                    </p>
                  ) : (
                    <div>
                      <FeedRow icon={Sun}         label="Morning feed"   value={pony.feedMorning} />
                      <FeedRow icon={Moon}        label="Evening feed"   value={pony.feedEvening} />
                      <FeedRow icon={Wheat}       label="Hay / forage"   value={pony.feedHay} />
                      <FeedRow icon={FlaskConical} label="Supplements"   value={pony.feedSupplements} />
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        <p className="text-xs text-center text-muted-foreground pt-4 border-t border-border">
          Update feeding details on each pony's profile page.
        </p>
      </div>
    </Shell>
  );
}
