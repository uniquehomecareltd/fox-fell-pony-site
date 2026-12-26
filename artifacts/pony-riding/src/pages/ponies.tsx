import { Shell } from "@/components/layout/shell";
import { useListPonies } from "@workspace/api-client-react";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";
import { Leaf, Ruler, Info } from "lucide-react";
import defaultPonyImg from "../assets/images/default-pony.png";

export default function Ponies() {
  const { data: ponies, isLoading } = useListPonies();

  const difficultyColors = {
    beginner: "bg-green-100 text-green-800 border-green-200 dark:bg-green-900/30 dark:text-green-400 dark:border-green-800/50",
    intermediate: "bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-400 dark:border-yellow-800/50",
    advanced: "bg-red-100 text-red-800 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800/50"
  };

  return (
    <Shell>
      <div className="space-y-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-border pb-6">
          <div>
            <h1 className="text-3xl font-serif font-bold text-primary tracking-tight">The Yard Roster</h1>
            <p className="text-muted-foreground mt-1">Our fell ponies and schoolmasters.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {isLoading ? (
            Array(8).fill(0).map((_, i) => (
              <Card key={i} className="overflow-hidden border-border">
                <Skeleton className="h-48 w-full rounded-none" />
                <CardHeader className="pb-2">
                  <Skeleton className="h-6 w-2/3" />
                  <Skeleton className="h-4 w-1/3" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-4/5 mt-2" />
                </CardContent>
              </Card>
            ))
          ) : (
            ponies?.map((pony) => (
              <Link key={pony.id} href={`/ponies/${pony.id}`}>
                <Card className="overflow-hidden border-border group hover:border-primary/30 transition-all hover:shadow-md cursor-pointer h-full flex flex-col bg-card/40 hover:bg-card/80">
                  <div className="aspect-[4/3] w-full overflow-hidden bg-muted relative">
                    <img 
                      src={pony.imageUrl || defaultPonyImg} 
                      alt={pony.name} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-in-out"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    {!pony.isAvailable && (
                      <div className="absolute top-3 right-3">
                        <Badge variant="destructive" className="shadow-sm">Unavailable</Badge>
                      </div>
                    )}
                  </div>
                  
                  <CardHeader className="pb-3 flex-none relative">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-serif text-xl font-bold text-foreground group-hover:text-primary transition-colors">{pony.name}</h3>
                        <p className="text-sm text-muted-foreground">{pony.breed} • {pony.age} yrs</p>
                      </div>
                      <Badge variant="outline" className={`capitalize ${difficultyColors[pony.difficulty]}`}>
                        {pony.difficulty}
                      </Badge>
                    </div>
                  </CardHeader>
                  
                  <CardContent className="flex-1 flex flex-col justify-end text-sm text-muted-foreground pb-4 space-y-3">
                    {pony.heightHands && (
                      <div className="flex items-center gap-2">
                        <Ruler className="h-4 w-4 opacity-70" />
                        <span>{pony.heightHands} hh</span>
                      </div>
                    )}
                    <div className="flex items-center gap-2">
                      <Info className="h-4 w-4 opacity-70" />
                      <span className="truncate">{pony.color}</span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))
          )}
        </div>
      </div>
    </Shell>
  );
}
