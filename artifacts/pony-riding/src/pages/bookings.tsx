import { Shell } from "@/components/layout/shell";
import { useListBookings } from "@workspace/api-client-react";
import type { BookingDetail } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { CalendarDays, Plus, Clock, MapPin, Leaf, User } from "lucide-react";
import { format, parseISO } from "date-fns";

export default function Bookings() {
  const { data, isLoading } = useListBookings();
  const bookings = data as BookingDetail[] | undefined;

  return (
    <Shell>
      <div className="space-y-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-border pb-6">
          <div>
            <h1 className="text-3xl font-serif font-bold text-primary tracking-tight">The Ledger</h1>
            <p className="text-muted-foreground mt-1">All yard bookings and schedules.</p>
          </div>
          <Link href="/bookings/new">
            <Button className="bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm transition-all hover:shadow-md">
              <Plus className="mr-2 h-4 w-4" />
              New Booking
            </Button>
          </Link>
        </div>

        <div className="bg-card border border-border rounded-lg shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-muted/50 border-b border-border">
                <tr>
                  <th className="px-6 py-4 font-medium">Date & Time</th>
                  <th className="px-6 py-4 font-medium">Rider</th>
                  <th className="px-6 py-4 font-medium">Pony</th>
                  <th className="px-6 py-4 font-medium">Duration</th>
                  <th className="px-6 py-4 font-medium">Status</th>
                  <th className="px-6 py-4 font-medium text-right">Price</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {isLoading ? (
                  Array(5).fill(0).map((_, i) => (
                    <tr key={i}>
                      <td className="px-6 py-4"><Skeleton className="h-4 w-24" /></td>
                      <td className="px-6 py-4"><Skeleton className="h-4 w-32" /></td>
                      <td className="px-6 py-4"><Skeleton className="h-4 w-24" /></td>
                      <td className="px-6 py-4"><Skeleton className="h-4 w-16" /></td>
                      <td className="px-6 py-4"><Skeleton className="h-6 w-20 rounded-full" /></td>
                      <td className="px-6 py-4 flex justify-end"><Skeleton className="h-4 w-12" /></td>
                    </tr>
                  ))
                ) : bookings?.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-muted-foreground">
                      <div className="flex flex-col items-center justify-center">
                        <CalendarDays className="h-10 w-10 mb-3 opacity-20" />
                        <p>The ledger is empty. No bookings found.</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  bookings?.map((booking) => (
                    <tr key={booking.id} className="hover:bg-muted/30 transition-colors group">
                      <td className="px-6 py-4">
                        <div className="font-medium text-foreground">{format(parseISO(booking.date), 'EEE, MMM do')}</div>
                        <div className="text-muted-foreground flex items-center mt-1">
                          <Clock className="h-3 w-3 mr-1" />
                          {booking.timeSlot}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <Link href={`/riders/${booking.rider.id}`} className="font-medium hover:text-secondary transition-colors inline-flex items-center gap-2">
                          <User className="h-3 w-3 opacity-50" />
                          {booking.rider.name}
                        </Link>
                      </td>
                      <td className="px-6 py-4">
                        <Link href={`/ponies/${booking.pony.id}`} className="font-medium hover:text-secondary transition-colors inline-flex items-center gap-2">
                          <Leaf className="h-3 w-3 opacity-50" />
                          {booking.pony.name}
                        </Link>
                      </td>
                      <td className="px-6 py-4 text-muted-foreground">
                        {booking.durationMinutes} mins
                      </td>
                      <td className="px-6 py-4">
                        <Badge variant="outline" className={
                          booking.status === 'upcoming' ? 'bg-blue-100 text-blue-800 border-blue-200' :
                          booking.status === 'completed' ? 'bg-green-100 text-green-800 border-green-200' :
                          'bg-gray-100 text-gray-800 border-gray-200'
                        }>
                          {booking.status}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 text-right font-medium">
                        £{booking.priceGbp}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Shell>
  );
}
