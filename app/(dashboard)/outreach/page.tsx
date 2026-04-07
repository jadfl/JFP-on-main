"use client"

import { useState } from "react"
import { useAppStore, OutreachLog, EmailType } from "@/lib/store"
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Search, MailOpen, Mail, Reply, Plus } from "lucide-react"
import { format } from "date-fns"

const EMAIL_TYPES: EmailType[] = [
  'anniversary',
  'birthday partner 1',
  'birthday partner 2',
  'holiday campaign',
  'album upsell',
  'mini session offer',
  'referral request',
  'check-in',
]

export default function OutreachPage() {
  const { outreach, clients, addOutreach } = useAppStore()
  const [searchQuery, setSearchQuery] = useState("")
  const [isAddLogOpen, setIsAddLogOpen] = useState(false)

  const filteredLogs = outreach.filter(log =>
    log.couple_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    log.subject_line.toLowerCase().includes(searchQuery.toLowerCase()) ||
    log.email_type.toLowerCase().includes(searchQuery.toLowerCase())
  ).sort((a, b) => new Date(b.date_sent).getTime() - new Date(a.date_sent).getTime())

  const handleAddLog = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    const clientId = formData.get('client_id') as string
    const selectedClient = clients.find(c => c.client_id === clientId)
    const newLog: OutreachLog = {
      outreach_id: `OUT-${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`,
      client_id: clientId,
      linked_booking_id: selectedClient?.linked_booking_id,
      couple_name: selectedClient?.couple_name || formData.get('couple_name') as string,
      sent_to: formData.get('sent_to') as string,
      email_type: formData.get('email_type') as EmailType,
      date_sent: formData.get('date_sent') as string,
      subject_line: formData.get('subject_line') as string,
      opened: false,
      replied: false,
      outcome_notes: formData.get('outcome_notes') as string || '',
    }
    addOutreach(newLog)
    setIsAddLogOpen(false)
  }

  return (
    <div className="flex-1 space-y-6 p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <div>
          <h2 className="text-3xl font-bold tracking-tight font-serif text-stone-900">Email Campaign Log</h2>
          <p className="text-stone-500">Track outreach, anniversaries, and follow-ups.</p>
        </div>
        <div className="flex items-center space-x-2">
          <Dialog open={isAddLogOpen} onOpenChange={setIsAddLogOpen}>
            <DialogTrigger render={<Button className="bg-stone-900 text-stone-50 hover:bg-stone-800" />}>
              <Plus className="mr-2 h-4 w-4" /> Log Outreach
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle className="font-serif text-2xl">Log Outreach Email</DialogTitle>
                <DialogDescription>Record a sent email campaign or follow-up.</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleAddLog} className="grid gap-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="client_id">Client</Label>
                  <Select name="client_id" defaultValue={clients[0]?.client_id || ""}>
                    <SelectTrigger id="client_id" className="bg-yellow-50/50 border-yellow-200">
                      <SelectValue placeholder="Select client" />
                    </SelectTrigger>
                    <SelectContent>
                      {clients.map(c => (
                        <SelectItem key={c.client_id} value={c.client_id}>{c.couple_name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="sent_to">Sent To (email address)</Label>
                  <Input id="sent_to" name="sent_to" type="email" placeholder="client@example.com" required className="bg-yellow-50/50 border-yellow-200" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="email_type">Email Type</Label>
                    <Select name="email_type" defaultValue="anniversary">
                      <SelectTrigger id="email_type" className="bg-yellow-50/50 border-yellow-200">
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        {EMAIL_TYPES.map(t => (
                          <SelectItem key={t} value={t}>{t}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="date_sent">Date Sent</Label>
                    <Input id="date_sent" name="date_sent" type="date" defaultValue={new Date().toISOString().split('T')[0]} required className="bg-yellow-50/50 border-yellow-200" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="subject_line">Subject Line</Label>
                  <Input id="subject_line" name="subject_line" placeholder="Happy Anniversary! 🎉" required className="bg-yellow-50/50 border-yellow-200" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="outcome_notes">Notes</Label>
                  <textarea
                    id="outcome_notes"
                    name="outcome_notes"
                    className="flex min-h-[60px] w-full rounded-md border border-stone-200 bg-white px-3 py-2 text-sm ring-offset-white placeholder:text-stone-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-950 focus-visible:ring-offset-2"
                    placeholder="Any notes about the email..."
                  />
                </div>
                <DialogFooter>
                  <Button type="submit" className="bg-stone-900 text-stone-50 hover:bg-stone-800">Save Log</Button>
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
              placeholder="Search logs..."
              className="pl-8 bg-white border-stone-200"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="rounded-md border border-stone-200 bg-white overflow-hidden shadow-sm">
        <Table>
          <TableHeader>
            <TableRow className="bg-stone-50/50 hover:bg-stone-50/50 border-b border-stone-200">
              <TableHead className="font-medium text-stone-500">Date Sent</TableHead>
              <TableHead className="font-medium text-stone-500">Recipient</TableHead>
              <TableHead className="font-medium text-stone-500">Type</TableHead>
              <TableHead className="font-medium text-stone-500">Subject</TableHead>
              <TableHead className="font-medium text-stone-500">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredLogs.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center text-stone-500">
                  No outreach logs found.
                </TableCell>
              </TableRow>
            ) : (
              filteredLogs.map((log) => (
                <TableRow key={log.outreach_id} className="hover:bg-stone-50/50 transition-colors">
                  <TableCell className="text-stone-600 whitespace-nowrap">
                    {format(new Date(log.date_sent), 'MMM d, yyyy')}
                  </TableCell>
                  <TableCell className="font-medium text-stone-900">
                    <div className="flex flex-col">
                      <span>{log.couple_name}</span>
                      <span className="text-xs text-stone-500 font-normal">{log.sent_to}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="bg-stone-50 text-stone-600 border-stone-200">
                      {log.email_type}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-stone-700 max-w-xs truncate">
                    {log.subject_line}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1 text-xs text-stone-500" title="Opened">
                        {log.opened ? <MailOpen className="h-4 w-4 text-emerald-600" /> : <Mail className="h-4 w-4 text-stone-400" />}
                      </div>
                      <div className="flex items-center gap-1 text-xs text-stone-500" title="Replied">
                        {log.replied ? <Reply className="h-4 w-4 text-blue-600" /> : <Reply className="h-4 w-4 text-stone-300" />}
                      </div>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
