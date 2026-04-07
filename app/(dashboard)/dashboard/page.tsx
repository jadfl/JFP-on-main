"use client"

import { useAppStore } from "@/lib/store"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"
import { Overview } from "@/components/overview"
import { RecentSales } from "@/components/recent-sales"
import { Camera, Users, CreditCard, CalendarDays } from "lucide-react"

export default function DashboardPage() {
  const { bookings, leads } = useAppStore()

  // Calculate metrics
  const totalRevenue = bookings.reduce((sum, booking) => sum + booking.package_price, 0)
  
  const upcomingWeddingsCount = bookings.filter(b => 
    b.booking_status === "booked" && new Date(b.wedding_date) > new Date()
  ).length

  const newLeadsCount = leads.filter(l => 
    l.inquiry_status === "new inquiry"
  ).length

  // Assuming a target of 40 weddings per year
  const bookedWeddingsThisYear = bookings.filter(b => 
    b.booking_status === "booked" && new Date(b.wedding_date).getFullYear() === new Date().getFullYear()
  ).length
  const availableDates = Math.max(0, 40 - bookedWeddingsThisYear)

  return (
    <div className="flex-col md:flex">
      <div className="flex-1 space-y-4 p-8 pt-6">
        <div className="flex items-center justify-between space-y-2">
          <h2 className="text-3xl font-bold tracking-tight font-serif">Dashboard</h2>
          <div className="flex items-center space-x-2">
            <Button className="bg-stone-900 text-stone-50 hover:bg-stone-800">Download Report</Button>
          </div>
        </div>
        <Tabs defaultValue="overview" className="space-y-4">
          <TabsList className="bg-stone-100">
            <TabsTrigger value="overview" className="data-[state=active]:bg-white">Overview</TabsTrigger>
            <TabsTrigger value="analytics" className="data-[state=active]:bg-white">
              Analytics
            </TabsTrigger>
            <TabsTrigger value="reports" className="data-[state=active]:bg-white">
              Reports
            </TabsTrigger>
            <TabsTrigger value="notifications" className="data-[state=active]:bg-white">
              Notifications
            </TabsTrigger>
          </TabsList>
          <TabsContent value="overview" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <Card className="border-stone-200 shadow-sm">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Total Pipeline Value
                  </CardTitle>
                  <CreditCard className="h-4 w-4 text-stone-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold font-serif">${totalRevenue.toLocaleString()}</div>
                  <p className="text-xs text-stone-500">
                    All active & completed bookings
                  </p>
                </CardContent>
              </Card>
              <Card className="border-stone-200 shadow-sm">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Upcoming Weddings
                  </CardTitle>
                  <Camera className="h-4 w-4 text-stone-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold font-serif">{upcomingWeddingsCount}</div>
                  <p className="text-xs text-stone-500">
                    Scheduled future events
                  </p>
                </CardContent>
              </Card>
              <Card className="border-stone-200 shadow-sm">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">New Leads</CardTitle>
                  <Users className="h-4 w-4 text-stone-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold font-serif">{newLeadsCount}</div>
                  <p className="text-xs text-stone-500">
                    Awaiting response
                  </p>
                </CardContent>
              </Card>
              <Card className="border-stone-200 shadow-sm">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Available Dates
                  </CardTitle>
                  <CalendarDays className="h-4 w-4 text-stone-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold font-serif">{availableDates}</div>
                  <p className="text-xs text-stone-500">
                    Remaining in {new Date().getFullYear()} season
                  </p>
                </CardContent>
              </Card>
            </div>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
              <Card className="col-span-4 border-stone-200 shadow-sm">
                <CardHeader>
                  <CardTitle className="font-serif text-xl">Revenue Overview</CardTitle>
                </CardHeader>
                <CardContent className="pl-2">
                  <Overview />
                </CardContent>
              </Card>
              <Card className="col-span-3 border-stone-200 shadow-sm">
                <CardHeader>
                  <CardTitle className="font-serif text-xl">Recent Bookings</CardTitle>
                  <CardDescription>
                    Latest couples added to the system.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <RecentSales />
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
