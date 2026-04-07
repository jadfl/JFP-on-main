"use client"

import { useAppStore } from "@/lib/store"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { CheckCircle2, Clock, AlertCircle, Calendar } from "lucide-react"
import { format, isPast, differenceInDays } from "date-fns"

export default function SystemHubPage() {
  const { bookings, outreach } = useAppStore()

  // Payment Health
  const overdueDeposits = bookings.filter(b =>
    b.deposit_due_date && isPast(new Date(b.deposit_due_date)) && b.booking_status === "booked"
  )
  
  const overdueBalances = bookings.filter(b => 
    b.balance_due_date && isPast(new Date(b.balance_due_date)) && b.booking_status === "booked"
  )

  // Workflow / Upcoming
  const upcomingWeddings = bookings
    .filter(b => b.booking_status === "booked" && new Date(b.wedding_date) > new Date())
    .sort((a, b) => new Date(a.wedding_date).getTime() - new Date(b.wedding_date).getTime())
    .slice(0, 5)

  const pendingOutreach = outreach
    .filter(o => !o.opened && !o.replied)
    .sort((a, b) => new Date(b.date_sent).getTime() - new Date(a.date_sent).getTime())
    .slice(0, 5)

  return (
    <div className="flex-1 space-y-6 p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <div>
          <h2 className="text-3xl font-bold tracking-tight font-serif text-stone-900">System Hub</h2>
          <p className="text-stone-500">Workflow and payment health center.</p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {/* Payment Health */}
        <Card className="col-span-1 shadow-sm border-stone-200">
          <CardHeader>
            <CardTitle className="text-lg font-serif flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-amber-600" />
              Payment Health
            </CardTitle>
            <CardDescription>Action required on payments</CardDescription>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[300px] pr-4">
              <div className="space-y-4">
                {overdueDeposits.length === 0 && overdueBalances.length === 0 && (
                  <div className="text-sm text-stone-500 flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    All payments are up to date.
                  </div>
                )}
                
                {overdueDeposits.map(booking => (
                  <div key={`dep-${booking.booking_id}`} className="flex flex-col space-y-1 border-b border-stone-100 pb-3 last:border-0">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-stone-900">{booking.couple_name}</span>
                      <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">Overdue Deposit</Badge>
                    </div>
                    <div className="flex items-center justify-between text-xs text-stone-500">
                      <span>Due: {booking.deposit_due_date ? format(new Date(booking.deposit_due_date), 'MMM d, yyyy') : 'N/A'}</span>
                      <span className="font-medium text-stone-900">${booking.deposit_amount?.toLocaleString()}</span>
                    </div>
                  </div>
                ))}

                {overdueBalances.map(booking => (
                  <div key={`bal-${booking.booking_id}`} className="flex flex-col space-y-1 border-b border-stone-100 pb-3 last:border-0">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-stone-900">{booking.couple_name}</span>
                      <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">Overdue Balance</Badge>
                    </div>
                    <div className="flex items-center justify-between text-xs text-stone-500">
                      <span>Due: {booking.balance_due_date ? format(new Date(booking.balance_due_date), 'MMM d, yyyy') : 'N/A'}</span>
                      <span className="font-medium text-stone-900">${booking.balance_amount?.toLocaleString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Upcoming Weddings */}
        <Card className="col-span-1 shadow-sm border-stone-200">
          <CardHeader>
            <CardTitle className="text-lg font-serif flex items-center gap-2">
              <Calendar className="h-5 w-5 text-stone-700" />
              Upcoming Weddings
            </CardTitle>
            <CardDescription>Next 5 scheduled events</CardDescription>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[300px] pr-4">
              <div className="space-y-4">
                {upcomingWeddings.length === 0 ? (
                  <div className="text-sm text-stone-500">No upcoming weddings scheduled.</div>
                ) : (
                  upcomingWeddings.map(booking => {
                    const daysUntil = differenceInDays(new Date(booking.wedding_date), new Date())
                    return (
                      <div key={booking.booking_id} className="flex flex-col space-y-1 border-b border-stone-100 pb-3 last:border-0">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium text-stone-900">{booking.couple_name}</span>
                          <Badge variant="secondary" className="bg-stone-100 text-stone-700">
                            {daysUntil === 0 ? 'Today' : daysUntil === 1 ? 'Tomorrow' : `In ${daysUntil} days`}
                          </Badge>
                        </div>
                        <div className="flex items-center justify-between text-xs text-stone-500">
                          <span>{format(new Date(booking.wedding_date), 'MMM d, yyyy')}</span>
                          <span>{booking.venue_name || 'Venue TBD'}</span>
                        </div>
                      </div>
                    )
                  })
                )}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Pending Outreach */}
        <Card className="col-span-1 shadow-sm border-stone-200">
          <CardHeader>
            <CardTitle className="text-lg font-serif flex items-center gap-2">
              <Clock className="h-5 w-5 text-blue-600" />
              Recent Outreach
            </CardTitle>
            <CardDescription>Awaiting response</CardDescription>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[300px] pr-4">
              <div className="space-y-4">
                {pendingOutreach.length === 0 ? (
                  <div className="text-sm text-stone-500">No pending outreach.</div>
                ) : (
                  pendingOutreach.map(log => (
                    <div key={log.outreach_id} className="flex flex-col space-y-1 border-b border-stone-100 pb-3 last:border-0">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-stone-900">{log.couple_name}</span>
                        <Badge variant="outline" className="text-xs">{log.email_type}</Badge>
                      </div>
                      <div className="flex flex-col text-xs text-stone-500">
                        <span className="truncate">Subj: {log.subject_line}</span>
                        <span>Sent: {format(new Date(log.date_sent), 'MMM d, yyyy')}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
