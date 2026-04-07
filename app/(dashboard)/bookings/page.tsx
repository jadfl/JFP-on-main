"use client"

import { useState } from "react"
import { useAppStore, Booking } from "@/lib/store"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Plus, Search, List, Calendar as CalendarIcon, ChevronLeft, ChevronRight, Pencil } from "lucide-react"
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, eachDayOfInterval, isSameMonth, isToday, isSameDay, addMonths, subMonths, parseISO } from "date-fns"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

function getInitials(coupleName: string) {
  return coupleName
    .split("&")
    .map((part) => part.trim()[0] || "")
    .join("")
    .slice(0, 2)
    .toUpperCase()
}

export default function BookingsPage() {
  const { bookings, addBooking, updateBooking, setup } = useAppStore()
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedYear, setSelectedYear] = useState<string>("All")
  const [viewMode, setViewMode] = useState<"list" | "calendar">("list")
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [editingBooking, setEditingBooking] = useState<Booking | null>(null)
  const [formPrice, setFormPrice] = useState<number>(setup.packages?.[0]?.default_price || 4500)
  const [formDeposit, setFormDeposit] = useState<number>((setup.packages?.[0]?.default_price || 4500) * (setup.packages?.[0]?.deposit_percentage || 0.25))

  const years = Array.from(new Set(bookings.map(b => new Date(b.wedding_date).getFullYear().toString())))
    .sort((a, b) => Number(b) - Number(a))

  const filteredBookings = bookings.filter(booking => {
    const matchesSearch = booking.couple_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      booking.venue_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      booking.city_state.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesYear = selectedYear === "All" || new Date(booking.wedding_date).getFullYear().toString() === selectedYear;

    return matchesSearch && matchesYear;
  }).sort((a, b) => new Date(a.wedding_date).getTime() - new Date(b.wedding_date).getTime())

  const handleCreateBooking = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    const newBookingId = `BKG-${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`
    
    const newBooking: Booking = {
      booking_id: newBookingId,
      couple_name: formData.get('couple_name') as string,
      partner_1_name: formData.get('partner_1_name') as string,
      partner_2_name: formData.get('partner_2_name') as string,
      email_1: formData.get('email_1') as string,
      email_2: formData.get('email_2') as string,
      phone_1: formData.get('phone_1') as string,
      phone_2: formData.get('phone_2') as string,
      planner_name: formData.get('planner_name') as string,
      planner_contact: formData.get('planner_contact') as string,
      package_type: formData.get('package_type') as string,
      package_price: Number(formData.get('package_price')),
      deposit_amount: Number(formData.get('deposit_amount')),
      balance_amount: Number(formData.get('package_price')) - Number(formData.get('deposit_amount')),
      wedding_date: formData.get('wedding_date') as string,
      ceremony_time: formData.get('ceremony_time') as string || '14:00',
      venue_name: formData.get('venue_name') as string,
      city_state: formData.get('city_state') as string,
      deposit_due_date: formData.get('deposit_due_date') as string || new Date().toISOString().split('T')[0],
      balance_due_date: formData.get('balance_due_date') as string || new Date().toISOString().split('T')[0],
      booking_status: 'booked',
      notes: formData.get('notes') as string,
      lead_source: formData.get('lead_source') as string || 'Direct',
      created_at: new Date().toISOString().split('T')[0],
      updated_at: new Date().toISOString().split('T')[0],
    }

    addBooking(newBooking)
    setIsAddDialogOpen(false)
  }

  const handleEditBooking = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!editingBooking) return
    const formData = new FormData(e.currentTarget)
    
    const updatedBooking: Partial<Booking> = {
      couple_name: formData.get('couple_name') as string,
      partner_1_name: formData.get('partner_1_name') as string,
      partner_2_name: formData.get('partner_2_name') as string,
      email_1: formData.get('email_1') as string,
      email_2: formData.get('email_2') as string,
      phone_1: formData.get('phone_1') as string,
      phone_2: formData.get('phone_2') as string,
      planner_name: formData.get('planner_name') as string,
      planner_contact: formData.get('planner_contact') as string,
      package_type: formData.get('package_type') as string,
      package_price: Number(formData.get('package_price')),
      deposit_amount: Number(formData.get('deposit_amount')),
      balance_amount: Number(formData.get('package_price')) - Number(formData.get('deposit_amount')),
      wedding_date: formData.get('wedding_date') as string,
      ceremony_time: formData.get('ceremony_time') as string || '14:00',
      venue_name: formData.get('venue_name') as string,
      city_state: formData.get('city_state') as string,
      deposit_due_date: formData.get('deposit_due_date') as string || new Date().toISOString().split('T')[0],
      balance_due_date: formData.get('balance_due_date') as string || new Date().toISOString().split('T')[0],
      notes: formData.get('notes') as string,
      lead_source: formData.get('lead_source') as string || 'Direct',
    }

    updateBooking(editingBooking.booking_id, updatedBooking)
    setEditingBooking(null)
  }

  const monthStart = startOfMonth(currentMonth)
  const monthEnd = endOfMonth(monthStart)
  const startDate = startOfWeek(monthStart)
  const endDate = endOfWeek(monthEnd)

  const calendarDays = eachDayOfInterval({
    start: startDate,
    end: endDate
  })

  const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1))
  const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1))

  return (
    <div className="flex-1 space-y-6 p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <div>
          <h2 className="text-3xl font-bold tracking-tight font-serif text-stone-900">Bookings</h2>
          <p className="text-stone-500">Manage your past and upcoming weddings.</p>
        </div>
        <div className="flex items-center space-x-2">
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger render={<Button className="bg-stone-900 text-stone-50 hover:bg-stone-800 shadow" />}>
              <Plus className="mr-2 h-4 w-4" /> Add Booking
            </DialogTrigger>
            <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="font-serif text-2xl">Add New Record</DialogTitle>
                <DialogDescription>
                  Enter the details for the new booking.
                </DialogDescription>
              </DialogHeader>
              
              <form onSubmit={handleCreateBooking} className="grid gap-6 py-4">
                {/* STEP 1 */}
                <div className="space-y-4">
                  <div className="bg-purple-900 text-stone-50 px-3 py-1.5 rounded-md text-sm font-medium flex items-center gap-2">
                    <span>⚙️</span> STEP 1 — SELECT ACTION
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2 col-span-2">
                      <Label htmlFor="action_type">Action Type <span className="text-stone-400 text-xs font-normal ml-2">← Choose what this entry does</span></Label>
                      <Input id="action_type" placeholder="New 2026 Booking" defaultValue="New Booking" className="bg-yellow-50/50 border-yellow-200" />
                    </div>
                    <div className="space-y-2 col-span-2">
                      <Label htmlFor="existing_client_id">Existing Client ID <span className="text-stone-400 text-xs font-normal ml-2">← Only fill if updating an existing record</span></Label>
                      <Input id="existing_client_id" placeholder="" className="bg-blue-50/50 border-blue-200" />
                    </div>
                  </div>
                </div>

                {/* SECTION A */}
                <div className="space-y-4">
                  <div className="bg-stone-900 text-stone-50 px-3 py-1.5 rounded-md text-sm font-medium flex items-center gap-2">
                    <span>👥</span> SECTION A — COUPLE & CONTACT DETAILS
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2 col-span-2">
                      <Label htmlFor="couple_name">Couple Name <span className="text-stone-400 text-xs font-normal ml-2">e.g. &quot;Emma &amp; James Sullivan&quot;</span></Label>
                      <Input id="couple_name" name="couple_name" placeholder="Emma & James Sullivan" required className="bg-yellow-50/50 border-yellow-200" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="partner_1_name">Partner 1 Name</Label>
                      <Input id="partner_1_name" name="partner_1_name" placeholder="Emma" required />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="partner_2_name">Partner 2 Name</Label>
                      <Input id="partner_2_name" name="partner_2_name" placeholder="James" required />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email_1">Email – Partner 1</Label>
                      <Input id="email_1" name="email_1" type="email" placeholder="emma@example.com" required className="bg-blue-50/50 border-blue-200" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email_2">Email – Partner 2</Label>
                      <Input id="email_2" name="email_2" type="email" placeholder="james@example.com" className="bg-blue-50/50 border-blue-200" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phone_1">Phone – Partner 1</Label>
                      <Input id="phone_1" name="phone_1" placeholder="(555) 123-4567" required className="bg-blue-50/50 border-blue-200" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phone_2">Phone – Partner 2</Label>
                      <Input id="phone_2" name="phone_2" placeholder="(555) 987-6543" className="bg-blue-50/50 border-blue-200" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="planner_name">Planner Name (Optional)</Label>
                      <Input id="planner_name" name="planner_name" placeholder="Sarah Jenkins" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="planner_contact">Planner Email/Phone (Optional)</Label>
                      <Input id="planner_contact" name="planner_contact" placeholder="sarah@example.com" />
                    </div>
                  </div>
                </div>

                {/* SECTION B */}
                <div className="space-y-4">
                  <div className="bg-teal-800 text-stone-50 px-3 py-1.5 rounded-md text-sm font-medium flex items-center gap-2">
                    <span>📅</span> SECTION B — WEDDING DETAILS
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="wedding_date">Wedding Date</Label>
                      <Input id="wedding_date" name="wedding_date" type="date" required className="bg-yellow-50/50 border-yellow-200" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="ceremony_time">Ceremony Time</Label>
                      <Input id="ceremony_time" name="ceremony_time" type="time" className="bg-blue-50/50 border-blue-200" />
                    </div>
                    <div className="space-y-2 col-span-2">
                      <Label htmlFor="venue_name">Venue Name</Label>
                      <Input id="venue_name" name="venue_name" placeholder="The Grand Estate" required className="bg-yellow-50/50 border-yellow-200" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="city_state">City / State</Label>
                      <Select name="city_state" defaultValue={setup.city_options?.[0] || ""}>
                        <SelectTrigger id="city_state" className="bg-yellow-50/50 border-yellow-200">
                          <SelectValue placeholder="Select city/state" />
                        </SelectTrigger>
                        <SelectContent>
                          {setup.city_options?.map(city => (
                            <SelectItem key={city} value={city}>{city}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>

                {/* SECTION C */}
                <div className="space-y-4">
                  <div className="bg-amber-800 text-stone-50 px-3 py-1.5 rounded-md text-sm font-medium flex items-center gap-2">
                    <span>💳</span> SECTION C — PACKAGE & PAYMENT
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-2 col-span-3">
                      <Label htmlFor="package_type">Package Type</Label>
                      <Select
                        name="package_type"
                        defaultValue={setup.packages?.[0]?.name || "Full Day"}
                        onValueChange={(value) => {
                          const pkg = setup.packages.find(p => p.name === value)
                          if (pkg) {
                            setFormPrice(pkg.default_price)
                            setFormDeposit(pkg.default_price * pkg.deposit_percentage)
                          }
                        }}
                      >
                        <SelectTrigger id="package_type" className="bg-yellow-50/50 border-yellow-200">
                          <SelectValue placeholder="Select package" />
                        </SelectTrigger>
                        <SelectContent>
                          {setup.packages.map(pkg => (
                            <SelectItem key={pkg.name} value={pkg.name}>{pkg.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="total_price">Total Price ($)</Label>
                      <Input id="total_price" name="package_price" type="number" value={formPrice} onChange={(e) => setFormPrice(Number(e.target.value))} required className="bg-yellow-50/50 border-yellow-200" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="deposit_amount">Deposit Amount ($)</Label>
                      <Input id="deposit_amount" name="deposit_amount" type="number" value={formDeposit} onChange={(e) => setFormDeposit(Number(e.target.value))} required className="bg-yellow-50/50 border-yellow-200" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="balance_amount">Balance Amount ($)</Label>
                      <Input id="balance_amount" type="number" value={formPrice - formDeposit} readOnly className="bg-emerald-50/50 border-emerald-200 text-emerald-700 font-medium" />
                    </div>
                    <div className="space-y-2 col-span-1">
                      <Label htmlFor="deposit_due_date">Deposit Due Date</Label>
                      <Input id="deposit_due_date" name="deposit_due_date" type="date" className="bg-blue-50/50 border-blue-200" />
                    </div>
                    <div className="space-y-2 col-span-2">
                      <Label htmlFor="balance_due_date">Balance Due Date</Label>
                      <Input id="balance_due_date" name="balance_due_date" type="date" className="bg-blue-50/50 border-blue-200" />
                    </div>
                  </div>
                </div>

                {/* SECTION D */}
                <div className="space-y-4">
                  <div className="bg-slate-700 text-stone-50 px-3 py-1.5 rounded-md text-sm font-medium flex items-center gap-2">
                    <span>💌</span> SECTION D — CRM & OUTREACH (for past/all clients)
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="partner_1_birthday">Partner 1 Birthday</Label>
                      <Input id="partner_1_birthday" name="partner_1_birthday" type="date" className="bg-blue-50/50 border-blue-200" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="partner_2_birthday">Partner 2 Birthday</Label>
                      <Input id="partner_2_birthday" name="partner_2_birthday" type="date" className="bg-blue-50/50 border-blue-200" />
                    </div>
                    <div className="space-y-2 col-span-2">
                      <Label htmlFor="last_ann_email">Last Ann. Email Sent</Label>
                      <Input id="last_ann_email" type="date" className="bg-blue-50/50 border-blue-200" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="last_bday_email_p1">Last Birthday Email P1</Label>
                      <Input id="last_bday_email_p1" type="date" className="bg-blue-50/50 border-blue-200" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="last_bday_email_p2">Last Birthday Email P2</Label>
                      <Input id="last_bday_email_p2" type="date" className="bg-blue-50/50 border-blue-200" />
                    </div>
                  </div>
                </div>

                {/* SECTION E */}
                <div className="space-y-4">
                  <div className="bg-yellow-600 text-stone-50 px-3 py-1.5 rounded-md text-sm font-medium flex items-center gap-2">
                    <span>📝</span> SECTION E — NOTES & SPECIAL INSTRUCTIONS
                  </div>
                  <div className="grid grid-cols-1 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="lead_source">Lead Source</Label>
                      <Select name="lead_source" defaultValue={setup.lead_source_options?.[0] || ""}>
                        <SelectTrigger id="lead_source" className="bg-blue-50/50 border-blue-200">
                          <SelectValue placeholder="Select source" />
                        </SelectTrigger>
                        <SelectContent>
                          {setup.lead_source_options?.map(source => (
                            <SelectItem key={source} value={source}>{source}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="notes">Notes / Special Requests</Label>
                      <textarea 
                        id="notes" 
                        name="notes"
                        className="flex min-h-[80px] w-full rounded-md border border-stone-200 bg-yellow-50/50 px-3 py-2 text-sm ring-offset-white placeholder:text-stone-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-950 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                        placeholder="Any special requests or notes..."
                      />
                    </div>
                  </div>
                </div>

                {/* LEGEND & INSTRUCTIONS */}
                <div className="space-y-4">
                  <div className="bg-stone-700 text-stone-50 px-3 py-1.5 rounded-md text-sm font-medium flex items-center gap-2">
                    <span>ℹ️</span> LEGEND & INSTRUCTIONS
                  </div>
                  <div className="border border-stone-200 rounded-md overflow-hidden text-sm">
                    <div className="grid grid-cols-3 border-b border-stone-200">
                      <div className="p-2 border-r border-stone-200 flex items-center gap-2">
                        <div className="w-3 h-3 bg-yellow-200 rounded-sm"></div>
                        <span>Yellow cells</span>
                      </div>
                      <div className="p-2 col-span-2 text-stone-600 italic">Required fields — must be filled for a complete record</div>
                    </div>
                    <div className="grid grid-cols-3 border-b border-stone-200">
                      <div className="p-2 border-r border-stone-200 flex items-center gap-2">
                        <div className="w-3 h-3 bg-blue-200 rounded-sm"></div>
                        <span>Blue cells</span>
                      </div>
                      <div className="p-2 col-span-2 text-stone-600 italic">Optional but recommended for CRM outreach</div>
                    </div>
                    <div className="grid grid-cols-3 border-b border-stone-200">
                      <div className="p-2 border-r border-stone-200 flex items-center gap-2">
                        <div className="w-3 h-3 bg-emerald-200 rounded-sm"></div>
                        <span>Green cells</span>
                      </div>
                      <div className="p-2 col-span-2 text-stone-600 italic">Auto-calculated — do not edit manually</div>
                    </div>
                  </div>
                </div>

                <DialogFooter>
                  <Button type="submit" className="bg-stone-900 text-stone-50 hover:bg-stone-800">Save Record</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>

          <Dialog open={!!editingBooking} onOpenChange={(open) => !open && setEditingBooking(null)}>
            <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="font-serif text-2xl">Edit Booking</DialogTitle>
                <DialogDescription>
                  Update the details for this booking.
                </DialogDescription>
              </DialogHeader>
              
              {editingBooking && (
                <form onSubmit={handleEditBooking} className="grid gap-6 py-4">
                  {/* STEP 2 */}
                  <div className="space-y-4">
                    <div className="bg-blue-900 text-stone-50 px-3 py-1.5 rounded-md text-sm font-medium flex items-center gap-2">
                      <span>👤</span> STEP 2 — CLIENT DETAILS
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2 col-span-2">
                        <Label htmlFor="edit_couple_name">Couple Name</Label>
                        <Input id="edit_couple_name" name="couple_name" defaultValue={editingBooking.couple_name} required className="bg-yellow-50/50 border-yellow-200" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="edit_partner_1_name">Partner 1 Name</Label>
                        <Input id="edit_partner_1_name" name="partner_1_name" defaultValue={editingBooking.partner_1_name} required />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="edit_partner_2_name">Partner 2 Name</Label>
                        <Input id="edit_partner_2_name" name="partner_2_name" defaultValue={editingBooking.partner_2_name} required />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="edit_email_1">Email – Partner 1</Label>
                        <Input id="edit_email_1" name="email_1" type="email" defaultValue={editingBooking.email_1} required className="bg-blue-50/50 border-blue-200" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="edit_email_2">Email – Partner 2</Label>
                        <Input id="edit_email_2" name="email_2" type="email" defaultValue={editingBooking.email_2} className="bg-blue-50/50 border-blue-200" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="edit_phone_1">Phone – Partner 1</Label>
                        <Input id="edit_phone_1" name="phone_1" defaultValue={editingBooking.phone_1} required className="bg-blue-50/50 border-blue-200" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="edit_phone_2">Phone – Partner 2</Label>
                        <Input id="edit_phone_2" name="phone_2" defaultValue={editingBooking.phone_2} className="bg-blue-50/50 border-blue-200" />
                      </div>
                    </div>
                  </div>

                  {/* STEP 3 */}
                  <div className="space-y-4">
                    <div className="bg-emerald-900 text-stone-50 px-3 py-1.5 rounded-md text-sm font-medium flex items-center gap-2">
                      <span>📅</span> STEP 3 — WEDDING DETAILS
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="edit_wedding_date">Wedding Date</Label>
                        <Input id="edit_wedding_date" name="wedding_date" type="date" defaultValue={editingBooking.wedding_date} required className="bg-yellow-50/50 border-yellow-200" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="edit_ceremony_time">Ceremony Time</Label>
                        <Input id="edit_ceremony_time" name="ceremony_time" type="time" defaultValue={editingBooking.ceremony_time} className="bg-blue-50/50 border-blue-200" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="edit_venue_name">Venue Name</Label>
                        <Input id="edit_venue_name" name="venue_name" defaultValue={editingBooking.venue_name} required className="bg-blue-50/50 border-blue-200" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="edit_city_state">City, State</Label>
                        <Input id="edit_city_state" name="city_state" defaultValue={editingBooking.city_state} required className="bg-blue-50/50 border-blue-200" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="edit_planner_name">Planner Name</Label>
                        <Input id="edit_planner_name" name="planner_name" defaultValue={editingBooking.planner_name} className="bg-blue-50/50 border-blue-200" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="edit_planner_contact">Planner Contact</Label>
                        <Input id="edit_planner_contact" name="planner_contact" defaultValue={editingBooking.planner_contact} className="bg-blue-50/50 border-blue-200" />
                      </div>
                    </div>
                  </div>

                  {/* STEP 4 */}
                  <div className="space-y-4">
                    <div className="bg-rose-900 text-stone-50 px-3 py-1.5 rounded-md text-sm font-medium flex items-center gap-2">
                      <span>💰</span> STEP 4 — FINANCIALS
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2 col-span-2">
                        <Label htmlFor="edit_package_type">Package Type</Label>
                        <Select name="package_type" defaultValue={editingBooking.package_type}>
                          <SelectTrigger id="edit_package_type" className="bg-yellow-50/50 border-yellow-200">
                            <SelectValue placeholder="Select package" />
                          </SelectTrigger>
                          <SelectContent>
                            {setup.packages?.map(p => (
                              <SelectItem key={p.name} value={p.name}>{p.name}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="edit_package_price">Package Price ($)</Label>
                        <Input id="edit_package_price" name="package_price" type="number" defaultValue={editingBooking.package_price} required className="bg-yellow-50/50 border-yellow-200" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="edit_deposit_amount">Deposit Amount ($)</Label>
                        <Input id="edit_deposit_amount" name="deposit_amount" type="number" defaultValue={editingBooking.deposit_amount} required className="bg-yellow-50/50 border-yellow-200" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="edit_deposit_due_date">Deposit Due Date</Label>
                        <Input id="edit_deposit_due_date" name="deposit_due_date" type="date" defaultValue={editingBooking.deposit_due_date} required className="bg-blue-50/50 border-blue-200" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="edit_balance_due_date">Balance Due Date</Label>
                        <Input id="edit_balance_due_date" name="balance_due_date" type="date" defaultValue={editingBooking.balance_due_date} required className="bg-blue-50/50 border-blue-200" />
                      </div>
                    </div>
                  </div>

                  {/* STEP 5 */}
                  <div className="space-y-4">
                    <div className="bg-stone-800 text-stone-50 px-3 py-1.5 rounded-md text-sm font-medium flex items-center gap-2">
                      <span>📝</span> STEP 5 — ADDITIONAL INFO
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2 col-span-2">
                        <Label htmlFor="edit_notes">Notes</Label>
                        <Input id="edit_notes" name="notes" defaultValue={editingBooking.notes} className="bg-blue-50/50 border-blue-200" />
                      </div>
                      <div className="space-y-2 col-span-2">
                        <Label htmlFor="edit_lead_source">Lead Source</Label>
                        <Select name="lead_source" defaultValue={editingBooking.lead_source}>
                          <SelectTrigger id="edit_lead_source" className="bg-blue-50/50 border-blue-200">
                            <SelectValue placeholder="Select source" />
                          </SelectTrigger>
                          <SelectContent>
                            {setup.lead_source_options?.map(s => (
                              <SelectItem key={s} value={s}>{s}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>

                  <DialogFooter>
                    <Button type="submit" className="bg-stone-900 text-stone-50 hover:bg-stone-800">Save Changes</Button>
                  </DialogFooter>
                </form>
              )}
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Tabs defaultValue="All" value={selectedYear} onValueChange={setSelectedYear} className="w-full space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex flex-1 items-center space-x-2">
            <div className="relative w-64">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-stone-500" />
              <Input
                placeholder="Search bookings..."
                className="pl-8 bg-white border-stone-200"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="flex items-center rounded-md border border-stone-200 bg-white p-1">
              <button
                onClick={() => setViewMode("list")}
                className={`flex items-center justify-center rounded px-3 py-1.5 text-sm font-medium transition-colors ${
                  viewMode === "list" ? "bg-stone-100 text-stone-900 shadow-sm" : "text-stone-500 hover:text-stone-900"
                }`}
              >
                <List className="mr-2 h-4 w-4" />
                List
              </button>
              <button
                onClick={() => setViewMode("calendar")}
                className={`flex items-center justify-center rounded px-3 py-1.5 text-sm font-medium transition-colors ${
                  viewMode === "calendar" ? "bg-stone-100 text-stone-900 shadow-sm" : "text-stone-500 hover:text-stone-900"
                }`}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                Calendar
              </button>
            </div>
          </div>
          <TabsList className="bg-stone-100/50 border border-stone-200">
            <TabsTrigger value="All" className="data-[state=active]:bg-white data-[state=active]:shadow-sm">All Time</TabsTrigger>
            {years.map(year => (
              <TabsTrigger key={year} value={year} className="data-[state=active]:bg-white data-[state=active]:shadow-sm">
                {year}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>

        <TabsContent value={selectedYear} className="m-0">
          {viewMode === "list" ? (
            <div className="rounded-md border border-stone-200 bg-white shadow-sm">
              <Table>
                <TableHeader>
                  <TableRow className="bg-stone-50/50 hover:bg-stone-50/50 border-b border-stone-200">
                    <TableHead className="w-[100px] font-medium text-stone-500">ID</TableHead>
                    <TableHead className="font-medium text-stone-500">Cover</TableHead>
                    <TableHead className="font-medium text-stone-500">Couple</TableHead>
                    <TableHead className="font-medium text-stone-500">Date</TableHead>
                    <TableHead className="font-medium text-stone-500">Location</TableHead>
                    <TableHead className="font-medium text-stone-500">Package</TableHead>
                    <TableHead className="text-right font-medium text-stone-500">Status</TableHead>
                    <TableHead className="text-right font-medium text-stone-500 w-[100px]">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredBookings.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} className="h-24 text-center text-stone-500">
                        No bookings found.
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredBookings.map((booking) => (
                      <TableRow key={booking.booking_id} className="hover:bg-stone-50/50 transition-colors">
                        <TableCell className="font-medium text-stone-600">{booking.booking_id}</TableCell>
                        <TableCell>
                          <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-md border border-stone-200 bg-gradient-to-br from-stone-100 via-white to-stone-200 text-xs font-semibold text-stone-700">
                            {getInitials(booking.couple_name)}
                          </div>
                        </TableCell>
                        <TableCell className="font-medium text-stone-900">{booking.couple_name}</TableCell>
                        <TableCell className="text-stone-600">{format(new Date(booking.wedding_date), 'MMM d, yyyy')}</TableCell>
                        <TableCell className="text-stone-600">
                          <div className="flex flex-col">
                            <span>{booking.venue_name}</span>
                            <span className="text-xs text-stone-400">{booking.city_state}</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-stone-600">{booking.package_type}</TableCell>
                        <TableCell className="text-right">
                          <Badge 
                            variant="secondary"
                            className={
                              booking.booking_status === "completed" ? "bg-stone-100 text-stone-700 hover:bg-stone-100" : 
                              booking.booking_status === "booked" ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-50" : 
                              booking.booking_status === "inquiry" ? "bg-blue-50 text-blue-700 hover:bg-blue-50" :
                              "bg-red-50 text-red-700 hover:bg-red-50"
                            }
                          >
                            {booking.booking_status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 w-8 p-0 text-stone-500 hover:text-stone-900"
                            onClick={() => setEditingBooking(booking)}
                            title={`Edit ${booking.booking_id}`}
                          >
                            <Pencil className="h-4 w-4" />
                            <span className="sr-only">Edit</span>
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="rounded-md border border-stone-200 bg-white shadow-sm p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-stone-900">
                  {format(currentMonth, 'MMMM yyyy')}
                </h3>
                <div className="flex space-x-2">
                  <Button variant="outline" size="icon" onClick={prevMonth}>
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <Button variant="outline" size="icon" onClick={nextMonth}>
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <div className="grid grid-cols-7 gap-px bg-stone-200 rounded-md overflow-hidden">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                  <div key={day} className="bg-stone-50 py-2 text-center text-xs font-semibold text-stone-500">
                    {day}
                  </div>
                ))}
                {calendarDays.map((day, dayIdx) => {
                  const dayBookings = filteredBookings.filter(b => isSameDay(parseISO(b.wedding_date), day));
                  return (
                    <div
                      key={day.toString()}
                      className={`min-h-[100px] bg-white p-2 ${
                        !isSameMonth(day, currentMonth) ? 'bg-stone-50/50 text-stone-400' : 'text-stone-900'
                      }`}
                    >
                      <div className={`flex h-6 w-6 items-center justify-center rounded-full text-sm ${
                        isToday(day) ? 'bg-stone-900 text-stone-50 font-semibold' : ''
                      }`}>
                        {format(day, 'd')}
                      </div>
                      <div className="mt-2 flex flex-col gap-1">
                        {dayBookings.map(booking => (
                          <div key={booking.booking_id} className="rounded px-2 py-1 text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-100 truncate">
                            {booking.couple_name}
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
