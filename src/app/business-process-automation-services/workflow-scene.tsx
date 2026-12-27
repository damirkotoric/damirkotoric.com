import type { CSSProperties } from "react";
import {
  Barcode, BedDouble, Bug, CalendarCheck, CalendarClock, ClipboardCheck, ClipboardPlus,
  FileCheck2, FileClock, FileSignature, FileStack, FolderCheck, HardHat, House, Inbox,
  Landmark, ListChecks, Mail, MailCheck, PackageCheck, ReceiptText, ScanLine, ScrollText,
  ShieldCheck, Truck, Users, Warehouse, Wrench, Car, FileSearch, ChartNoAxesCombined,
  type LucideIcon,
} from "lucide-react";

type Scene = [string, LucideIcon, string, LucideIcon, string, LucideIcon, string];
const scenes: Record<string, Scene> = {
  freight: ["#ffa452", Mail, "Email", PackageCheck, "Check load", Truck, "Dispatch"],
  logistics: ["#65d4ff", Truck, "Delivery", FileSignature, "Check proof", ReceiptText, "Invoice"],
  accounting: ["#61edbd", FileStack, "Three records", FileSearch, "Match items", ListChecks, "Approval"],
  ecommerce: ["#f49aff", Barcode, "Return", ScanLine, "Scan parcel", MailCheck, "Confirmation"],
  hospitality: ["#ffb85a", Users, "Group size", BedDouble, "Find rooms", ReceiptText, "Quote"],
  healthcare: ["#73e0fd", Inbox, "Referrals", ClipboardPlus, "Check files", FolderCheck, "Intake"],
  software: ["#b89dff", Bug, "Bug reports", FileStack, "Group tickets", ChartNoAxesCombined, "Live view"],
  construction: ["#ffab63", HardHat, "Work ticket", Wrench, "Add costs", FileSignature, "Sign-off"],
  insurance: ["#8ad7ff", Car, "Claim", ShieldCheck, "Check policy", Mail, "Request proof"],
  legal: ["#f3acfa", ScrollText, "Lease", FileClock, "Find dates", CalendarClock, "Reminder"],
  manufacturing: ["#82edca", Warehouse, "Batch", FileCheck2, "Verify tests", PackageCheck, "Shipment"],
  government: ["#ffb885", Landmark, "Permit", ClipboardCheck, "Check plans", FileCheck2, "Review"],
  mortgages: ["#abacff", House, "Loan file", CalendarCheck, "Match dates", ListChecks, "Missing items"],
};

export function WorkflowScene({ id }: { id: string }) {
  const [tint, Input, from, Process, step, Output, to] = scenes[id];
  const nodes = [[Input, from],[Process,step],[Output,to]] as const;
  return <div className="wf-scene" style={{"--tint":tint} as CSSProperties}>
    <svg viewBox="0 0 600 200" preserveAspectRatio="none" fill="none" aria-hidden="true">
      {Array.from({length:17},(_,i) => (
        <path key={i} pathLength="100" d={`M-10 ${20+9*i} Q65 ${10+10*i} 100 98 C195 ${260-19*i} 211 ${10+11*i} 300 98 S450 98 500 98 H610`} />
      ))}
    </svg>
    {nodes.map(([Icon,title],i) => <div key={title} className="wf-node">
      <div><Icon strokeWidth={i===1 ? 1.5 : 1.7} aria-hidden="true" /></div>
      <span>{title}</span>
    </div>)}
  </div>;
}
