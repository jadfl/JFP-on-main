"use client"

import { useState } from "react"
import { useAppStore } from "@/lib/store"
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
import { Plus, Search, ArrowRight, CheckCircle2 } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { format } from "date-fns"
import { Lead, Booking } from "@/lib/store"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

export default function LeadsPage() {
  const { leads, addBooking, addLead, updateLead, setup } = useAppStore()
  const [searchQuery, setSearchQuery] = useState("")
  const [convertingLead, setConvertingLead] = useState<Lead | null>(null)
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)

  const filteredLeads = leads.filter(lead => 
    lead.couple_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    lead.email.toLowerCase().includes(searchQuery.toLowerCase())
  ).sort((a, b) => new Date(b.inquiry_date).getTime() - new Date(a.inquiry_date).getTime())

  const handleConvert = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!convertingLead) return

    const formData = new FormData(e.currentTarget)
    const newBookingId = `BKG-${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`
    
    const newBooking: Booking = {
      booking_id: newBookingId,
      couple_name: formData.get('couple_name') as string,
      partner_1_name: formData.get('partner_1_name') as string,
      partner_2_name: formData.get('partner_2_name') as string,
      email_1: formData.get('email_1') as string,
      phone_1: formData.get('phone_1') as string,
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
      notes: convertingLead.notes,
      lead_source: convertingLead.lead_source,
      created_at: new Date().toISOString().split('T')[0],
      updated_at: new Date().toISOString().split('T')[0],
    }

    addBooking(newBooking)
    updateLead(convertingLead.lead_id, {
      converted_to_booking: true,
      linked_booking_id: newBookingId,
      inquiry_status: 'won'
    })
    
    setConvertingLead(null)
  }

  return (
    <div className="flex-1 space-y-6 p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <div>
          <h2 className="text-3xl font-bold tracking-tight font-serif text-stone-900">Leads Pipeline</h2>
          <p className="text-stone-500">Manage your new inquiries and pipeline.</p>
        </div>
        <div className="flex items-center space-x-2">
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger render={<Button className="bg-stone-900 text-stone-50 hover:bg-stone-800 shadow" />}>
              <Plus className="mr-2 h-4 w-4" /> Add Lead
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle className="font-serif text-2xl">Add New Lead</DialogTitle>
                <DialogDescription>
                  Enter the basic details for the new inquiry.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                const newLead: Lead = {
                  lead_id: `LD-${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`,
                  inquiry_date: new Date().toISOString().split('T')[0],
                  couple_name: formData.get('couple_name') as string,
                  email: formData.get('email') as string,
                  phone: (formData.get('phone') as string) || "",
                  wedding_date: formData.get('wedding_date') as string,
                  venue_interest: formData.get('venue_interest') as string,
                  budget_range: formData.get('budget_range') as string,
                  lead_source: formData.get('lead_source') as string,
                  inquiry_status: 'new inquiry',
                  followup_date: (formData.get('followup_date') as string) || '',
                  notes: formData.get('notes') as string,
                  converted_to_booking: false
                };
                addLead(newLead);
                setIsAddDialogOpen(false);
              }}>
                <div className="grid gap-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="couple_name">Couple Name</Label>
                    <Input id="couple_name" name="couple_name" placeholder="Emma & James" required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" name="email" type="email" placeholder="emma@example.com" required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone</Label>
                    <Input id="phone" name="phone" placeholder="(555) 123-4567" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="wedding_date">Wedding Date (if known)</Label>
                    <Input id="wedding_date" name="wedding_date" type="date" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="venue_interest">Venue Interest</Label>
                    <Input id="venue_interest" name="venue_interest" placeholder="The Grand Estate" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="budget_range">Budget Range</Label>
                    <Input id="budget_range" name="budget_range" placeholder="$4k - $6k" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="lead_source">Lead Source</Label>
                    <Select name="lead_source" defaultValue={setup.lead_source_options?.[0] || ""}>
                      <SelectTrigger id="lead_source">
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
                    <Label htmlFor="notes">Notes</Label>
                    <textarea 
                      id="notes" 
                      name="notes"
                      className="flex min-h-[80px] w-full rounded-md border border-stone-200 bg-white px-3 py-2 text-sm ring-offset-white placeholder:text-stone-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-950 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                      placeholder="Any initial notes..."
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button type="submit" className="bg-stone-900 text-stone-50 hover:bg-stone-800">Save Lead</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex flex-1 items-center space-x-2">
          <div className="relative w-64">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-stone-500" />
            <Input
              placeholder="Search leads..."
              className="pl-8 bg-white border-stone-200"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="rounded-md border border-stone-200 bg-white shadow-sm">
        <Table>
          <TableHeader>
            <TableRow className="bg-stone-50/50 hover:bg-stone-50/50 border-b border-stone-200">
              <TableHead className="font-medium text-stone-500">Inquiry Date</TableHead>
              <TableHead className="font-medium text-stone-500">Couple</TableHead>
              <TableHead className="font-medium text-stone-500">Contact</TableHead>
              <TableHead className="font-medium text-stone-500">Budget</TableHead>
              <TableHead className="font-medium text-stone-500">Source</TableHead>
              <TableHead className="font-medium text-stone-500">Status</TableHead>
              <TableHead className="text-right font-medium text-stone-500">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredLeads.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="h-24 text-center text-stone-500">
                  No leads found.
                </TableCell>
              </TableRow>
            ) : (
              filteredLeads.map((lead) => (
                <TableRow key={lead.lead_id} className="hover:bg-stone-50/50 transition-colors">
                  <TableCell className="text-stone-600 whitespace-nowrap">
                    {format(new Date(lead.inquiry_date), 'MMM d, yyyy')}
                  </TableCell>
                  <TableCell className="font-medium text-stone-900">
                    {lead.couple_name}
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col text-sm">
                      <span className="text-stone-600">{lead.email}</span>
                      <span className="text-stone-500 text-xs">{lead.phone}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-stone-600">
                    {lead.budget_range}
                  </TableCell>
                  <TableCell className="text-stone-600">
                    {lead.lead_source}
                  </TableCell>
                  <TableCell>
                    <Badge 
                      variant="secondary"
                      className={
                        lead.inquiry_status === "won" ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-50" :
                        lead.inquiry_status === "lost" ? "bg-red-50 text-red-700 hover:bg-red-50" :
                        lead.inquiry_status === "new inquiry" ? "bg-blue-50 text-blue-700 hover:bg-blue-50" :
                        "bg-stone-100 text-stone-700 hover:bg-stone-100"
                      }
                    >
                      {lead.inquiry_status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    {lead.converted_to_booking ? (
                      <Badge variant="outline" className="bg-stone-50 text-stone-500 border-stone-200">
                        <CheckCircle2 className="mr-1 h-3 w-3" /> Converted
                      </Badge>
                    ) : (
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="h-8 text-xs bg-white hover:bg-stone-50"
                        onClick={() => setConvertingLead(lead)}
                      >
                        Convert <ArrowRight className="ml-1 h-3 w-3" />
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={!!convertingLead} onOpenChange={(open) => !open && setConvertingLead(null)}>
        <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-serif text-2xl">Convert Lead to Booking</DialogTitle>
            <DialogDescription>
              Review and complete the booking details to convert this lead.
            </DialogDescription>
          </DialogHeader>
          
          {convertingLead && (
            <form onSubmit={handleConvert} className="grid gap-6 py-4">
              {/* SECTION A */}
              <div className="space-y-4">
                <div className="bg-stone-900 text-stone-50 px-3 py-1.5 rounded-md text-sm font-medium flex items-center gap-2">
                  <span>👥</span> SECTION A — COUPLE & CONTACT DETAILS
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2 col-span-2">
                    <Label htmlFor="convert_couple_name">Couple Name</Label>
                    <Input id="convert_couple_name" name="couple_name" defaultValue={convertingLead.couple_name} required className="bg-yellow-50/50 border-yellow-200" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="convert_partner_1_name">Partner 1 Name</Label>
                    <Input id="convert_partner_1_name" name="partner_1_name" defaultValue={convertingLead.partner_1_name || convertingLead.couple_name.split(' & ')[0]} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="convert_partner_2_name">Partner 2 Name</Label>
                    <Input id="convert_partner_2_name" name="partner_2_name" defaultValue={convertingLead.partner_2_name || convertingLead.couple_name.split(' & ')[1]} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="convert_email_1">Email – Partner 1</Label>
                    <Input id="convert_email_1" name="email_1" type="email" defaultValue={convertingLead.email} required className="bg-blue-50/50 border-blue-200" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="convert_phone_1">Phone – Partner 1</Label>
                    <Input id="convert_phone_1" name="phone_1" defaultValue={convertingLead.phone} required className="bg-blue-50/50 border-blue-200" />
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
                    <Label htmlFor="convert_wedding_date">Wedding Date</Label>
                    <Input id="convert_wedding_date" name="wedding_date" type="date" defaultValue={convertingLead.wedding_date} required className="bg-yellow-50/50 border-yellow-200" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="convert_ceremony_time">Ceremony Time</Label>
                    <Input id="convert_ceremony_time" name="ceremony_time" type="time" defaultValue={convertingLead.ceremony_time || "14:00"} className="bg-blue-50/50 border-blue-200" />
                  </div>
                  <div className="space-y-2 col-span-2">
                    <Label htmlFor="convert_venue_name">Venue Name</Label>
                    <Input id="convert_venue_name" name="venue_name" defaultValue={convertingLead.venue_interest} required className="bg-yellow-50/50 border-yellow-200" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="convert_city_state">City / State</Label>
                    <Select name="city_state" defaultValue={convertingLead.city_state || (setup.city_options?.[0] || "")}>
                      <SelectTrigger id="convert_city_state" className="bg-yellow-50/50 border-yellow-200">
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
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2 col-span-2">
                    <Label htmlFor="convert_package_type">Package Type</Label>
                    <Select 
                      name="package_type" 
                      defaultValue={convertingLead.package_type || (setup.packages?.[0]?.name || "Full Day")}
                      onValueChange={(value) => {
                        const pkg = setup.packages.find(p => p.name === value)
                        if (pkg) {
                          const priceInput = document.getElementById('convert_package_price') as HTMLInputElement
                          const depositInput = document.getElementById('convert_deposit_amount') as HTMLInputElement
                          if (priceInput) priceInput.value = pkg.default_price.toString()
                          if (depositInput) depositInput.value = (pkg.default_price * pkg.deposit_percentage).toString()
                        }
                      }}
                    >
                      <SelectTrigger id="convert_package_type" className="bg-yellow-50/50 border-yellow-200">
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
                    <Label htmlFor="convert_package_price">Total Price ($)</Label>
                    <Input id="convert_package_price" name="package_price" type="number" defaultValue={convertingLead.total_price || (setup.packages?.[0]?.default_price || 4500)} required className="bg-yellow-50/50 border-yellow-200" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="convert_deposit_amount">Deposit Amount ($)</Label>
                    <Input id="convert_deposit_amount" name="deposit_amount" type="number" defaultValue={convertingLead.deposit_amount || ((setup.packages?.[0]?.default_price || 4500) * (setup.packages?.[0]?.deposit_percentage || 0.25))} required className="bg-yellow-50/50 border-yellow-200" />
                  </div>
                </div>
              </div>

              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setConvertingLead(null)}>Cancel</Button>
                <Button type="submit" className="bg-stone-900 text-stone-50 hover:bg-stone-800">Confirm Booking</Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
