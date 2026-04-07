"use client"

import { useAppStore } from "@/lib/store"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { format } from "date-fns"

export function RecentSales() {
  const { bookings } = useAppStore()

  // Get the 5 most recent bookings
  const recentBookings = [...bookings]
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 5)

  return (
    <div className="space-y-8">
      {recentBookings.map((booking) => {
        const initials = booking.couple_name
          .split(" & ")
          .map(n => n[0])
          .join("")
          .toUpperCase()
          .slice(0, 2)

        return (
          <div key={booking.booking_id} className="flex items-center">
            <Avatar className="h-9 w-9">
              <AvatarFallback className="bg-stone-100 text-stone-600 font-medium">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="ml-4 space-y-1">
              <p className="text-sm font-medium leading-none">{booking.couple_name}</p>
              <p className="text-sm text-muted-foreground">
                {booking.email_1}
              </p>
            </div>
            <div className="ml-auto font-medium text-emerald-600">
              +${booking.package_price.toLocaleString()}
            </div>
          </div>
        )
      })}
      {recentBookings.length === 0 && (
        <div className="text-sm text-stone-500 text-center py-4">
          No recent bookings found.
        </div>
      )}
    </div>
  )
}
