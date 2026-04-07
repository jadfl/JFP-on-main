"use client"

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { initialSetup } from './demo-data';
import { collection, doc, onSnapshot, setDoc, updateDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';

export type BookingStatus = 'inquiry' | 'booked' | 'completed' | 'cancelled';
export type LeadStatus = 'new inquiry' | 'contacted' | 'meeting scheduled' | 'proposal sent' | 'follow-up' | 'won' | 'lost';
export type EmailType = 'anniversary' | 'birthday partner 1' | 'birthday partner 2' | 'holiday campaign' | 'album upsell' | 'mini session offer' | 'referral request' | 'check-in';

export interface Booking {
  booking_id: string;
  couple_name: string;
  partner_1_name: string;
  partner_2_name: string;
  email_1: string;
  email_2?: string;
  phone_1: string;
  phone_2?: string;
  planner_name?: string;
  planner_contact?: string;
  package_type: string;
  package_price: number;
  deposit_amount: number;
  balance_amount: number;
  wedding_date: string;
  ceremony_time: string;
  venue_name: string;
  city_state: string;
  deposit_due_date: string;
  balance_due_date: string;
  booking_status: BookingStatus;
  notes: string;
  lead_source: string;
  created_at: string;
  updated_at: string;
}

export interface Client {
  client_id: string;
  linked_booking_id: string;
  partner_1_name: string;
  partner_2_name: string;
  couple_name: string;
  email_1: string;
  email_2?: string;
  phone_1: string;
  phone_2?: string;
  wedding_date: string;
  anniversary_display: string;
  partner_1_birthday?: string;
  partner_2_birthday?: string;
  tags: string[];
  client_status: 'active' | 'past';
  created_at: string;
  updated_at: string;
}

export interface OutreachLog {
  outreach_id: string;
  client_id: string;
  linked_booking_id?: string;
  couple_name: string;
  sent_to: string;
  email_type: EmailType;
  date_sent: string;
  subject_line: string;
  opened: boolean;
  replied: boolean;
  outcome_notes: string;
  next_followup_date?: string;
}

export interface Expense {
  expense_id: string;
  linked_booking_id?: string;
  expense_category: string;
  expense_name: string;
  amount: number;
  expense_date: string;
  paid_status: 'paid' | 'pending';
  notes: string;
}

export type Lead = {
  lead_id: string;
  inquiry_date: string;
  couple_name: string;
  email: string;
  phone: string;
  wedding_date: string;
  venue_interest: string;
  budget_range: string;
  lead_source: string;
  inquiry_status: string;
  followup_date?: string;
  notes: string;
  converted_to_booking: boolean;
  linked_booking_id?: string;
  partner_1_name?: string;
  partner_2_name?: string;
  ceremony_time?: string;
  city_state?: string;
  package_type?: string;
  total_price?: number;
  deposit_amount?: number;
};

export interface SystemSetup {
  control_date: string;
  packages: { name: string; default_price: number; deposit_percentage: number }[];
  allowed_statuses: string[];
  allowed_email_types: string[];
  allowed_lead_statuses: string[];
  allowed_payment_statuses: string[];
  city_options: string[];
  lead_source_options: string[];
}

interface AppState {
  bookings: Booking[];
  clients: Client[];
  outreach: OutreachLog[];
  expenses: Expense[];
  leads: Lead[];
  setup: SystemSetup;
}

interface AppContextType extends AppState {
  addBooking: (booking: Booking) => void;
  updateBooking: (id: string, booking: Partial<Booking>) => void;
  addClient: (client: Client) => void;
  updateClient: (id: string, client: Partial<Client>) => void;
  addOutreach: (log: OutreachLog) => void;
  addExpense: (expense: Expense) => void;
  addLead: (lead: Lead) => void;
  updateLead: (id: string, lead: Partial<Lead>) => void;
  updateSetup: (setup: Partial<SystemSetup>) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>({
    bookings: [],
    clients: [],
    outreach: [],
    expenses: [],
    leads: [],
    setup: initialSetup,
  });

  useEffect(() => {
    const unsubBookings = onSnapshot(collection(db, 'bookings'), (snapshot) => {
      setState(s => ({ ...s, bookings: snapshot.docs.map(d => d.data() as Booking) }));
    }, (error) => handleFirestoreError(error, OperationType.GET, 'bookings'));

    const unsubLeads = onSnapshot(collection(db, 'leads'), (snapshot) => {
      setState(s => ({ ...s, leads: snapshot.docs.map(d => d.data() as Lead) }));
    }, (error) => handleFirestoreError(error, OperationType.GET, 'leads'));

    const unsubClients = onSnapshot(collection(db, 'clients'), (snapshot) => {
      setState(s => ({ ...s, clients: snapshot.docs.map(d => d.data() as Client) }));
    }, (error) => handleFirestoreError(error, OperationType.GET, 'clients'));

    const unsubOutreach = onSnapshot(collection(db, 'outreach'), (snapshot) => {
      setState(s => ({ ...s, outreach: snapshot.docs.map(d => d.data() as OutreachLog) }));
    }, (error) => handleFirestoreError(error, OperationType.GET, 'outreach'));

    const unsubExpenses = onSnapshot(collection(db, 'expenses'), (snapshot) => {
      setState(s => ({ ...s, expenses: snapshot.docs.map(d => d.data() as Expense) }));
    }, (error) => handleFirestoreError(error, OperationType.GET, 'expenses'));

    const unsubSetup = onSnapshot(doc(db, 'setup', 'system'), (docSnap) => {
      if (docSnap.exists()) {
        setState(s => ({ ...s, setup: docSnap.data() as SystemSetup }));
      } else {
        setDoc(doc(db, 'setup', 'system'), initialSetup).catch(e => handleFirestoreError(e, OperationType.WRITE, 'setup/system'));
      }
    }, (error) => handleFirestoreError(error, OperationType.GET, 'setup/system'));

    return () => {
      unsubBookings();
      unsubLeads();
      unsubClients();
      unsubOutreach();
      unsubExpenses();
      unsubSetup();
    };
  }, []);

  const addBooking = async (booking: Booking) => {
    try { await setDoc(doc(db, 'bookings', booking.booking_id), booking); }
    catch (error) { handleFirestoreError(error, OperationType.WRITE, `bookings/${booking.booking_id}`); }
  };
  const updateBooking = async (id: string, updates: Partial<Booking>) => {
    try { await updateDoc(doc(db, 'bookings', id), { ...updates, updated_at: new Date().toISOString().split('T')[0] }); }
    catch (error) { handleFirestoreError(error, OperationType.UPDATE, `bookings/${id}`); }
  };

  const addClient = async (client: Client) => {
    try { await setDoc(doc(db, 'clients', client.client_id), client); }
    catch (error) { handleFirestoreError(error, OperationType.WRITE, `clients/${client.client_id}`); }
  };
  const updateClient = async (id: string, updates: Partial<Client>) => {
    try { await updateDoc(doc(db, 'clients', id), { ...updates, updated_at: new Date().toISOString().split('T')[0] }); }
    catch (error) { handleFirestoreError(error, OperationType.UPDATE, `clients/${id}`); }
  };

  const addOutreach = async (log: OutreachLog) => {
    try { await setDoc(doc(db, 'outreach', log.outreach_id), log); }
    catch (error) { handleFirestoreError(error, OperationType.WRITE, `outreach/${log.outreach_id}`); }
  };
  const addExpense = async (expense: Expense) => {
    try { await setDoc(doc(db, 'expenses', expense.expense_id), expense); }
    catch (error) { handleFirestoreError(error, OperationType.WRITE, `expenses/${expense.expense_id}`); }
  };

  const addLead = async (lead: Lead) => {
    try { await setDoc(doc(db, 'leads', lead.lead_id), lead); }
    catch (error) { handleFirestoreError(error, OperationType.WRITE, `leads/${lead.lead_id}`); }
  };
  const updateLead = async (id: string, updates: Partial<Lead>) => {
    try { await updateDoc(doc(db, 'leads', id), updates); }
    catch (error) { handleFirestoreError(error, OperationType.UPDATE, `leads/${id}`); }
  };

  const updateSetup = async (updates: Partial<SystemSetup>) => {
    try { await updateDoc(doc(db, 'setup', 'system'), updates); }
    catch (error) { handleFirestoreError(error, OperationType.UPDATE, `setup/system`); }
  };

  return (
    <AppContext.Provider value={{
      ...state,
      addBooking,
      updateBooking,
      addClient,
      updateClient,
      addOutreach,
      addExpense,
      addLead,
      updateLead,
      updateSetup
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useAppStore() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppStore must be used within an AppProvider');
  }
  return context;
}
