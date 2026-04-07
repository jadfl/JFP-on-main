"use client"

import { useState } from "react"
import { useAppStore, Client } from "@/lib/store"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Search, Plus, Mail, Gift, Calendar, DollarSign } from "lucide-react"
import { format } from "date-fns"

export default function ClientsPage() {
  const { clients, bookings, addClient } = useAppStore()
  const [searchQuery, setSearchQuery] = useState("")
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)

  const filteredClients = clients.filter(client =>
    client.couple_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    client.email_1?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    client.email_2?.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const handleAddClient = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    const newClient: Client = {
      client_id: `CLT-${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`,
      linked_booking_id: formData.get('linked_booking_id') as string || '',
      partner_1_name: formData.get('partner_1_name') as string,
      partner_2_name: formData.get('partner_2_name') as string,
      couple_name: formData.get('couple_name') as string,
      email_1: formData.get('email_1') as string,
      email_2: formData.get('email_2') as string || undefined,
      phone_1: formData.get('phone_1') as string,
      phone_2: formData.get('phone_2') as string || undefined,
      wedding_date: formData.get('wedding_date') as string,
      anniversary_display: formData.get('wedding_date') ? format(new Date(formData.get('wedding_date') as string), 'MMM d') : '',
      partner_1_birthday: formData.get('partner_1_birthday') as string || undefined,
      partner_2_birthday: formData.get('partner_2_birthday') as string || undefined,
      tags: [],
      client_status: 'active',
      created_at: new Date().toISOString().split('T')[0],
      updated_at: new Date().toISOString().split('T')[0],
    }
    addClient(newClient)
    setIsAddDialogOpen(false)
  }

  return (
    <div className="flex-1 space-y-6 p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <div>
          <h2 className="text-3xl font-bold tracking-tight font-serif text-stone-900">Client CRM</h2>
          <p className="text-stone-500">Manage past clients, anniversaries, and outreach.</p>
        </div>
        <div className="flex items-center space-x-2">
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger render={<Button className="bg-stone-900 hover:bg-stone-800 text-white" />}>
              <Plus className="mr-2 h-4 w-4" /> Add Client
            </DialogTrigger>
            <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="font-serif text-2xl">Add New Client</DialogTitle>
                <DialogDescription>Enter the details for the new client record.</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleAddClient} className="grid gap-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="couple_name">Couple Name</Label>
                  <Input id="couple_name" name="couple_name" placeholder="Emma & James Sullivan" required className="bg-yellow-50/50 border-yellow-200" />
                </div>
                <div className="grid grid-cols-2 gap-4">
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
                    <Label htmlFor="wedding_date">Wedding Date</Label>
                    <Input id="wedding_date" name="wedding_date" type="date" required className="bg-yellow-50/50 border-yellow-200" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="linked_booking_id">Linked Booking ID</Label>
                    <Input id="linked_booking_id" name="linked_booking_id" placeholder="BKG-0001" className="bg-blue-50/50 border-blue-200" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="partner_1_birthday">Partner 1 Birthday</Label>
                    <Input id="partner_1_birthday" name="partner_1_birthday" type="date" className="bg-blue-50/50 border-blue-200" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="partner_2_birthday">Partner 2 Birthday</Label>
                    <Input id="partner_2_birthday" name="partner_2_birthday" type="date" className="bg-blue-50/50 border-blue-200" />
                  </div>
                </div>
                <DialogFooter>
                  <Button type="submit" className="bg-stone-900 text-stone-50 hover:bg-stone-800">Save Client</Button>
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
              placeholder="Search clients..."
              className="pl-8 bg-white border-stone-200"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="rounded-md border border-stone-200 bg-white shadow-sm overflow-x-auto">
        <Table className="min-w-[1200px]">
          <TableHeader>
            <TableRow className="bg-stone-50/50 hover:bg-stone-50/50 border-b border-stone-200">
              <TableHead className="font-medium text-stone-500 w-[200px]">Couple & Names</TableHead>
              <TableHead className="font-medium text-stone-500 w-[250px]">Contact Info</TableHead>
              <TableHead className="font-medium text-stone-500 w-[200px]">Wedding Details</TableHead>
              <TableHead className="font-medium text-stone-500 w-[200px]">Financials</TableHead>
              <TableHead className="font-medium text-stone-500 w-[200px]">CRM Dates</TableHead>
              <TableHead className="font-medium text-stone-500 w-[100px]">Status</TableHead>
              <TableHead className="text-right font-medium text-stone-500 w-[100px]">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredClients.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="h-24 text-center text-stone-500">
                  No clients found.
                </TableCell>
              </TableRow>
            ) : (
              filteredClients.map((client) => {
                const linkedBooking = bookings.find(b => b.booking_id === client.linked_booking_id)

                return (
                  <TableRow key={client.client_id} className="hover:bg-stone-50/50 transition-colors">
                    <TableCell className="font-medium text-stone-900">
                      <div className="flex flex-col">
                        <span className="font-semibold">{client.couple_name}</span>
                        <span className="text-xs text-stone-500 font-normal">
                          P1: {client.partner_1_name}
                        </span>
                        <span className="text-xs text-stone-500 font-normal">
                          P2: {client.partner_2_name}
                        </span>
                        {linkedBooking && (
                          <span className="text-xs text-blue-600 font-medium mt-1">
                            Linked: {linkedBooking.booking_id} ({linkedBooking.couple_name})
                          </span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col text-sm space-y-1">
                        <div className="flex flex-col">
                          <span className="text-stone-600 text-xs font-medium">Emails</span>
                          <span className="text-stone-500 text-xs">{client.email_1}</span>
                          {client.email_2 && <span className="text-stone-500 text-xs">{client.email_2}</span>}
                        </div>
                        <div className="flex flex-col pt-1">
                          <span className="text-stone-600 text-xs font-medium">Phones</span>
                          <span className="text-stone-500 text-xs">{client.phone_1}</span>
                          {client.phone_2 && <span className="text-stone-500 text-xs">{client.phone_2}</span>}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-stone-600">
                      <div className="flex flex-col space-y-1">
                        <div className="flex items-center gap-1.5 text-xs">
                          <Calendar className="h-3 w-3 text-stone-400" />
                          <span>{client.wedding_date ? format(new Date(client.wedding_date), 'MMM d, yyyy') : 'N/A'}</span>
                        </div>
                        {linkedBooking && (
                          <>
                            <span className="text-xs text-stone-500">{linkedBooking.venue_name}</span>
                            <span className="text-xs text-stone-400">{linkedBooking.city_state}</span>
                          </>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      {linkedBooking ? (
                        <div className="flex flex-col space-y-1">
                          <span className="text-xs font-medium text-stone-700">{linkedBooking.package_type}</span>
                          <div className="flex items-center gap-1.5 text-xs text-stone-600">
                            <DollarSign className="h-3 w-3 text-emerald-500" />
                            <span>Total: ${linkedBooking.package_price.toLocaleString()}</span>
                          </div>
                          <span className="text-xs text-stone-500">Bal: ${linkedBooking.balance_amount.toLocaleString()}</span>
                        </div>
                      ) : (
                        <span className="text-xs text-stone-400">No booking linked</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col space-y-1">
                        {client.anniversary_display && (
                          <div className="flex items-center gap-1.5 text-xs text-stone-600">
                            <Gift className="h-3 w-3 text-rose-400" />
                            <span>Anniv: {client.anniversary_display}</span>
                          </div>
                        )}
                        {client.partner_1_birthday && (
                          <span className="text-xs text-stone-500">P1 Bday: {format(new Date(client.partner_1_birthday), 'MMM d')}</span>
                        )}
                        {client.partner_2_birthday && (
                          <span className="text-xs text-stone-500">P2 Bday: {format(new Date(client.partner_2_birthday), 'MMM d')}</span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary" className={
                        client.client_status === 'active' ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-50' :
                        client.client_status === 'past' ? 'bg-stone-100 text-stone-700 hover:bg-stone-100' :
                        'bg-stone-100 text-stone-700 hover:bg-stone-100'
                      }>
                        {client.client_status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0 text-stone-500 hover:text-stone-900"
                        onClick={() => window.open(`mailto:${client.email_1}`, '_blank')}
                        title={`Email ${client.couple_name}`}
                      >
                        <Mail className="h-4 w-4" />
                        <span className="sr-only">Email</span>
                      </Button>
                    </TableCell>
                  </TableRow>
                )
              })
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
