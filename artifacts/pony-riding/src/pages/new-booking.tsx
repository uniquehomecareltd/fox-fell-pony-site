import { Shell } from "@/components/layout/shell";
import { useListPonies, useListRiders, useCreateBooking } from "@workspace/api-client-react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";

const bookingSchema = z.object({
  riderId: z.coerce.number().min(1, "Rider is required"),
  ponyId: z.coerce.number().min(1, "Pony is required"),
  date: z.string().min(1, "Date is required"),
  timeSlot: z.string().min(1, "Time slot is required"),
  durationMinutes: z.coerce.number().refine(val => [30, 60, 90].includes(val), "Duration must be 30, 60, or 90 mins"),
  notes: z.string().optional()
});

export default function NewBooking() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  const { data: riders, isLoading: loadingRiders } = useListRiders();
  const { data: ponies, isLoading: loadingPonies } = useListPonies({ available: true });
  
  const createBooking = useCreateBooking();

  const form = useForm<z.infer<typeof bookingSchema>>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      riderId: 0,
      ponyId: 0,
      date: new Date().toISOString().split('T')[0],
      timeSlot: "09:00",
      durationMinutes: 60,
      notes: ""
    }
  });

  const onSubmit = (data: z.infer<typeof bookingSchema>) => {
    createBooking.mutate({ data: data as any }, {
      onSuccess: () => {
        toast({
          title: "Booking confirmed",
          description: "The ride has been added to the ledger.",
        });
        setLocation("/bookings");
      },
      onError: () => {
        toast({
          title: "Failed to book",
          description: "Something went wrong. Please try again.",
          variant: "destructive"
        });
      }
    });
  };

  const timeSlots = ["09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00"];

  return (
    <Shell>
      <div className="max-w-2xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <div>
          <Link href="/bookings">
            <Button variant="ghost" size="sm" className="mb-4 text-muted-foreground hover:text-foreground">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Ledger
            </Button>
          </Link>
          
          <h1 className="text-3xl font-serif font-bold text-primary tracking-tight">Schedule a Ride</h1>
          <p className="text-muted-foreground mt-1">Book a pony for an upcoming session.</p>
        </div>

        <Card className="border-border shadow-sm bg-card/50">
          <CardContent className="p-6 md:p-8">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="riderId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Rider</FormLabel>
                        <Select 
                          disabled={loadingRiders} 
                          onValueChange={(val) => field.onChange(parseInt(val))}
                        >
                          <FormControl>
                            <SelectTrigger className="bg-background border-border">
                              <SelectValue placeholder="Select a rider" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {riders?.map(rider => (
                              <SelectItem key={rider.id} value={rider.id.toString()}>
                                {rider.name} ({rider.experienceLevel})
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="ponyId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Pony</FormLabel>
                        <Select 
                          disabled={loadingPonies} 
                          onValueChange={(val) => field.onChange(parseInt(val))}
                        >
                          <FormControl>
                            <SelectTrigger className="bg-background border-border">
                              <SelectValue placeholder="Select a pony" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {ponies?.map(pony => (
                              <SelectItem key={pony.id} value={pony.id.toString()}>
                                {pony.name} ({pony.difficulty})
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="date"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Date</FormLabel>
                        <FormControl>
                          <Input type="date" className="bg-background border-border" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="timeSlot"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Time Slot</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger className="bg-background border-border">
                              <SelectValue placeholder="Select time" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {timeSlots.map(time => (
                              <SelectItem key={time} value={time}>{time}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="durationMinutes"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Duration</FormLabel>
                        <Select onValueChange={(val) => field.onChange(parseInt(val))} defaultValue={field.value.toString()}>
                          <FormControl>
                            <SelectTrigger className="bg-background border-border">
                              <SelectValue placeholder="Select duration" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="30">30 minutes</SelectItem>
                            <SelectItem value="60">1 hour</SelectItem>
                            <SelectItem value="90">1.5 hours</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="notes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Notes (Optional)</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Any special requirements..." 
                          className="resize-none bg-background border-border" 
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="pt-4 border-t border-border flex justify-end">
                  <Button 
                    type="submit" 
                    className="bg-primary hover:bg-primary/90 text-primary-foreground min-w-[120px]"
                    disabled={createBooking.isPending}
                  >
                    {createBooking.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Confirm Booking"}
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </Shell>
  );
}
