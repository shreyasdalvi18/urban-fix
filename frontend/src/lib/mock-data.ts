export type Severity = "Critical" | "High" | "Medium" | "Low";
export type Status = "Submitted" | "In Progress" | "Resolved";
export type Category =
  | "Roads"
  | "Water Supply"
  | "Garbage"
  | "Electricity"
  | "Drainage"
  | "Public Safety"
  | "Encroachment";

export const CATEGORIES: Category[] = [
  "Roads",
  "Water Supply",
  "Garbage",
  "Electricity",
  "Drainage",
  "Public Safety",
  "Encroachment",
];

export const SEVERITIES: Severity[] = ["Critical", "High", "Medium", "Low"];
export const STATUSES: Status[] = ["Submitted", "In Progress", "Resolved"];

export const WARDS = [
  "Kothrud",
  "Shivajinagar",
  "Hadapsar",
  "Aundh",
  "Kharadi",
  "Warje",
  "Yerwada",
  "Katraj",
];

export const SLA_DAYS: Record<Severity, number> = {
  Critical: 2,
  High: 5,
  Medium: 10,
  Low: 15,
};

export type AuditEntry = { at: string; by: string; action: string };

export type Complaint = {
  id: string;
  title: string;
  description: string;
  category: Category;
  severity: Severity;
  status: Status;
  ward: string;
  location: string;
  createdAt: string;
  daysOpen: number;
  citizen: string;
  audit: AuditEntry[];
};

function build(
  id: string,
  title: string,
  description: string,
  category: Category,
  severity: Severity,
  status: Status,
  ward: string,
  location: string,
  createdAt: string,
  daysOpen: number,
  citizen: string,
  audit: AuditEntry[],
): Complaint {
  return {
    id,
    title,
    description,
    category,
    severity,
    status,
    ward,
    location,
    createdAt,
    daysOpen,
    citizen,
    audit,
  };
}

export const COMPLAINTS: Complaint[] = [
  build(
    "PMC-1041",
    "Giant pothole near Karve Road junction",
    "A deep pothole roughly two feet wide has opened up right before the Karve Road signal. Two-wheelers are swerving into the fast lane to avoid it and there have already been minor falls after the last rain.",
    "Roads",
    "Critical",
    "In Progress",
    "Kothrud",
    "Karve Road, opposite Mhatre Bridge",
    "2026-09-01",
    6,
    "Ananya Deshpande",
    [
      { at: "2026-09-01 09:12", by: "Citizen", action: "Complaint submitted with 2 photos" },
      { at: "2026-09-01 14:40", by: "Ward Officer (Kothrud)", action: "Verified on site, marked Critical" },
      { at: "2026-09-03 10:05", by: "Roads Dept.", action: "Status changed to In Progress, patching crew assigned" },
    ],
  ),
  build(
    "PMC-1042",
    "No water supply for four days",
    "Building C of Sai Residency has had no municipal water since Saturday. Tankers are being booked privately by every flat and the pressure in neighbouring lanes is also very low.",
    "Water Supply",
    "Critical",
    "Submitted",
    "Hadapsar",
    "Sai Residency, Magarpatta Road",
    "2026-09-04",
    3,
    "Rohit Kulkarni",
    [{ at: "2026-09-04 08:02", by: "Citizen", action: "Complaint submitted" }],
  ),
  build(
    "PMC-1043",
    "Garbage not collected for a week",
    "The community bin at the lane entrance is overflowing and stray dogs are dragging waste across the footpath. Smell is unbearable in the afternoon.",
    "Garbage",
    "High",
    "In Progress",
    "Shivajinagar",
    "Lane 4, Model Colony",
    "2026-08-28",
    10,
    "Meera Joshi",
    [
      { at: "2026-08-28 18:22", by: "Citizen", action: "Complaint submitted with 1 photo" },
      { at: "2026-08-30 11:00", by: "Solid Waste Dept.", action: "Status changed to In Progress" },
    ],
  ),
  build(
    "PMC-1044",
    "Street light dead on entire stretch",
    "Seven poles between the school gate and the bus stop are out. The stretch is completely dark after 7pm and it feels unsafe for students returning from tuition.",
    "Electricity",
    "High",
    "Submitted",
    "Warje",
    "Warje Malwadi main road",
    "2026-09-02",
    5,
    "Sandeep Pawar",
    [{ at: "2026-09-02 20:31", by: "Citizen", action: "Complaint submitted" }],
  ),
  build(
    "PMC-1045",
    "Drain overflowing into the lane",
    "The drainage chamber outside the clinic backs up every morning and sewage water spreads over the road where children walk to school.",
    "Drainage",
    "Critical",
    "Resolved",
    "Yerwada",
    "Near Vishrantwadi Chowk",
    "2026-08-20",
    18,
    "Farida Shaikh",
    [
      { at: "2026-08-20 07:55", by: "Citizen", action: "Complaint submitted with 3 photos" },
      { at: "2026-08-20 16:10", by: "Drainage Dept.", action: "Status changed to In Progress" },
      { at: "2026-08-24 12:45", by: "Drainage Dept.", action: "Chamber de-silted, status changed to Resolved" },
    ],
  ),
  build(
    "PMC-1046",
    "Hawkers blocking the footpath",
    "Stalls have expanded over the entire footpath outside the market gate, forcing pedestrians onto the road next to moving traffic.",
    "Encroachment",
    "Medium",
    "In Progress",
    "Aundh",
    "Aundh Market Road",
    "2026-08-30",
    8,
    "Vikram Rane",
    [
      { at: "2026-08-30 13:10", by: "Citizen", action: "Complaint submitted" },
      { at: "2026-09-01 09:30", by: "Encroachment Cell", action: "Notice issued, status changed to In Progress" },
    ],
  ),
  build(
    "PMC-1047",
    "Open electrical junction box",
    "A junction box at the corner is hanging open with live wires visible at child height, right beside a tea stall.",
    "Public Safety",
    "Critical",
    "In Progress",
    "Kharadi",
    "Kharadi Bypass service road",
    "2026-09-03",
    4,
    "Neha Bhosale",
    [
      { at: "2026-09-03 11:48", by: "Citizen", action: "Complaint submitted with 1 photo" },
      { at: "2026-09-03 15:20", by: "Ward Officer (Kharadi)", action: "Escalated, status changed to In Progress" },
    ],
  ),
  build(
    "PMC-1048",
    "Muddy water from taps",
    "Tap water has been brownish for three days across the whole society. We are boiling and filtering but it still smells earthy.",
    "Water Supply",
    "High",
    "Resolved",
    "Katraj",
    "Gokul Nagar, Katraj",
    "2026-08-25",
    13,
    "Prakash Iyer",
    [
      { at: "2026-08-25 09:00", by: "Citizen", action: "Complaint submitted" },
      { at: "2026-08-26 10:15", by: "Water Dept.", action: "Sample collected, status changed to In Progress" },
      { at: "2026-08-29 17:40", by: "Water Dept.", action: "Line flushed, status changed to Resolved" },
    ],
  ),
  build(
    "PMC-1049",
    "Speed breaker worn flat",
    "The speed breaker outside the primary school has worn down to nothing and cars now cross at full speed during pick-up hours.",
    "Roads",
    "Medium",
    "Submitted",
    "Aundh",
    "Sanewadi school gate, Aundh",
    "2026-09-05",
    2,
    "Kavita Naik",
    [{ at: "2026-09-05 08:44", by: "Citizen", action: "Complaint submitted" }],
  ),
  build(
    "PMC-1050",
    "Debris dumped on empty plot",
    "Construction debris is being dumped on the vacant plot at night, and dust blows into nearby homes every morning.",
    "Garbage",
    "Medium",
    "In Progress",
    "Kharadi",
    "Plot 22, Nilakanth Nagar",
    "2026-08-27",
    11,
    "Imran Qureshi",
    [
      { at: "2026-08-27 19:12", by: "Citizen", action: "Complaint submitted with 2 photos" },
      { at: "2026-08-31 10:00", by: "Solid Waste Dept.", action: "Status changed to In Progress" },
    ],
  ),
  build(
    "PMC-1051",
    "Flickering street light",
    "One pole flickers all night and buzzes loudly. Not urgent but it has been going on for a month.",
    "Electricity",
    "Low",
    "Submitted",
    "Kothrud",
    "Dahanukar Colony, Lane 7",
    "2026-09-06",
    1,
    "Suresh Gaikwad",
    [{ at: "2026-09-06 21:05", by: "Citizen", action: "Complaint submitted" }],
  ),
  build(
    "PMC-1052",
    "Missing manhole cover",
    "A manhole on the footpath has no cover at all. Someone has placed a branch in it as a warning.",
    "Drainage",
    "High",
    "In Progress",
    "Shivajinagar",
    "FC Road, near Goodluck Chowk",
    "2026-09-01",
    6,
    "Anil Marathe",
    [
      { at: "2026-09-01 07:30", by: "Citizen", action: "Complaint submitted with 1 photo" },
      { at: "2026-09-02 09:15", by: "Drainage Dept.", action: "Barricaded, status changed to In Progress" },
    ],
  ),
  build(
    "PMC-1053",
    "Unsafe pedestrian crossing",
    "The zebra crossing near the hospital gate has faded away and there is no signal, so crossing takes several minutes.",
    "Public Safety",
    "Medium",
    "Resolved",
    "Hadapsar",
    "Hadapsar hospital gate",
    "2026-08-18",
    20,
    "Deepa Salunkhe",
    [
      { at: "2026-08-18 10:20", by: "Citizen", action: "Complaint submitted" },
      { at: "2026-08-19 11:00", by: "Traffic Cell", action: "Status changed to In Progress" },
      { at: "2026-08-26 16:30", by: "Roads Dept.", action: "Crossing repainted, status changed to Resolved" },
    ],
  ),
  build(
    "PMC-1054",
    "Shop board over public path",
    "A shop has built a permanent ramp and board extending three feet into the public path.",
    "Encroachment",
    "Low",
    "Submitted",
    "Warje",
    "Warje shopping lane",
    "2026-09-04",
    3,
    "Tejas Shinde",
    [{ at: "2026-09-04 17:02", by: "Citizen", action: "Complaint submitted" }],
  ),
  build(
    "PMC-1055",
    "Cracked road after digging work",
    "A cable crew dug across the road and refilled it loosely. The patch has already sunk and cracked.",
    "Roads",
    "Low",
    "Resolved",
    "Yerwada",
    "Airport Road service lane",
    "2026-08-15",
    23,
    "Gauri Kadam",
    [
      { at: "2026-08-15 12:00", by: "Citizen", action: "Complaint submitted" },
      { at: "2026-08-17 09:45", by: "Roads Dept.", action: "Status changed to In Progress" },
      { at: "2026-08-23 14:20", by: "Roads Dept.", action: "Patch re-laid, status changed to Resolved" },
    ],
  ),
];

export const MY_COMPLAINT_IDS = ["PMC-1041", "PMC-1042", "PMC-1049", "PMC-1051", "PMC-1045"];

export function slaRemaining(c: Complaint) {
  const limit = SLA_DAYS[c.severity];
  return limit - c.daysOpen;
}

export function isBreached(c: Complaint) {
  return c.status !== "Resolved" && slaRemaining(c) < 0;
}

export function getComplaint(id: string) {
  return COMPLAINTS.find((c) => c.id.toLowerCase() === id.toLowerCase());
}
