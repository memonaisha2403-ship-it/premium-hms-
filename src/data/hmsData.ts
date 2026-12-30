export const MEDIA_ASSETS = {
  heroEcosystem: '/src/assets/images/hero_taqvion_3d_1798459675938.jpg',
  hmsLaptopEmber: '/src/assets/images/hms_laptop_ember_stage_1798466384466.jpg',
  hmsClinicalEmber: '/src/assets/images/hms_clinical_ember_card_1798466384477.jpg',
  pitchVideoThumbnail: '/src/assets/images/pitch_video_thumbnail_1798459678237.jpg',
  architectureNetwork: '/src/assets/images/hms_architecture_network_1797674401173.jpg',
  beforeDesk: '/src/assets/images/hospital_before_state_1797674400264.jpg',
  afterStation: '/src/assets/images/hospital_after_state_1797674399064.jpg',
  patientMobile: '/src/assets/images/patient_experience_mobile_1797674401360.jpg',
  leadershipCampus: '/src/assets/images/leadership_ambient_campus_1797674401395.jpg',
  animeBeforeBackdrop: '/src/assets/images/anime_before_backdrop_1798622093108.jpg',
  animeAfterBackdrop: '/src/assets/images/anime_after_backdrop_1798622094207.jpg',
} as const;

export const LIVE_HMS_URL = 'https://premium-taqvion-hmss.vercel.app/';

export type ModuleCategory =
  | 'All'
  | 'Core & Admin'
  | 'Clinical Care'
  | 'Diagnostics & Support'
  | 'Finance & Operations'
  | 'Intelligence & Compliance';

export interface HmsModule {
  id: string;
  index: number;
  name: string;
  category: Exclude<ModuleCategory, 'All'>;
  availability: 'available_prototype' | 'planned_roadmap';
  shortDescription: string;
  features: string[];
  workflowSummary: string;
  previewKind: 'dashboard' | 'patients' | 'clinical' | 'lab' | 'pharmacy' | 'billing' | 'ipd' | 'portal' | 'compliance' | 'analytics';
  iconName: string;
  screenshotUrl?: string;
  visible?: boolean;
}

export const HMS_MODULES: HmsModule[] = [
  {
    id: 'hospital-administration',
    index: 1,
    name: 'Hospital Administration',
    category: 'Core & Admin',
    availability: 'available_prototype',
    shortDescription: 'Centralized workspace for configuring hospital structure, departments, staff access, and operational oversight.',
    features: ['Department directory and setup', 'Staff account and role assignment', 'Operational calendar controls', 'Central notice and policy configuration'],
    workflowSummary: 'Administrators set up departments, configure shift rosters, assign role permissions, and monitor daily operational readiness across units.',
    previewKind: 'dashboard',
    iconName: 'Building2',
  },
  {
    id: 'multi-hospital-management',
    index: 2,
    name: 'Multi-Hospital & Multi-Branch Management',
    category: 'Core & Admin',
    availability: 'available_prototype',
    shortDescription: 'Unified oversight across main hospitals, specialty wings, and satellite clinics with tenant isolation logic.',
    features: ['Branch switching workspace', 'Tenant-scoped data views', 'Consolidated owner summary', 'Branch-wise staff allocation'],
    workflowSummary: 'Hospital groups monitor each branch independently while keeping ownership reporting structured under one platform umbrella.',
    previewKind: 'dashboard',
    iconName: 'GitBranch',
  },
  {
    id: 'patient-management',
    index: 3,
    name: 'Patient Management',
    category: 'Clinical Care',
    availability: 'available_prototype',
    shortDescription: 'Structured digital patient registration, demographic records, unique identifiers, and visit histories.',
    features: ['Digital registration intake', 'Centralized longitudinal profile', 'New vs returning patient tracking', 'Consent flag capture'],
    workflowSummary: 'Reception registers new or returning patients once, making demographics and visit history accessible to authorized clinical teams.',
    previewKind: 'patients',
    iconName: 'Users',
  },
  {
    id: 'opd-appointment-management',
    index: 4,
    name: 'OPD & Appointment Management',
    category: 'Clinical Care',
    availability: 'available_prototype',
    shortDescription: 'Organized outpatient scheduling, token queues, doctor slot allocation, and reception check-in flows.',
    features: ['Doctor slot scheduling', 'Walk-in and booked queue handling', 'Check-in status transitions', 'Follow-up appointment booking'],
    workflowSummary: 'Appointments route patients from reception check-in directly into the assigned doctor consultation queue.',
    previewKind: 'patients',
    iconName: 'CalendarCheck',
  },
  {
    id: 'doctor-dashboard',
    index: 5,
    name: 'Doctor Dashboard',
    category: 'Clinical Care',
    availability: 'available_prototype',
    shortDescription: 'Focused consultation workspace presenting today’s queue, patient history, orders, and pending lab reviews.',
    features: ['Daily appointment queue', 'Quick access to patient context', 'Diagnostic order review', 'Consultation status tracking'],
    workflowSummary: 'Doctors review arriving patients, inspect previous documentation, place orders, and complete notes in one interface.',
    previewKind: 'clinical',
    iconName: 'Stethoscope',
  },
  {
    id: 'emr-clinical-documentation',
    index: 6,
    name: 'EMR & Clinical Documentation',
    category: 'Clinical Care',
    availability: 'available_prototype',
    shortDescription: 'Structured electronic encounter notes, vitals, complaints, clinical impressions, and visit summaries.',
    features: ['SOAP and structured visit notes', 'Vitals and symptom capture', 'Diagnosis and observation logging', 'Encounter timeline history'],
    workflowSummary: 'Each outpatient or inpatient encounter records structured clinical entries tied to the central patient record.',
    previewKind: 'clinical',
    iconName: 'FileText',
  },
  {
    id: 'e-prescription',
    index: 7,
    name: 'E-Prescription',
    category: 'Clinical Care',
    availability: 'available_prototype',
    shortDescription: 'Digital medication ordering with dosage, frequency, duration, instructions, and pharmacy routing.',
    features: ['Structured medication lines', 'Dosage and duration templates', 'Print-ready prescription output', 'Pharmacy handoff visibility'],
    workflowSummary: 'Doctors issue digital prescriptions that reduce handwriting ambiguity and streamline pharmacy dispensing queues.',
    previewKind: 'clinical',
    iconName: 'ClipboardList',
  },
  {
    id: 'laboratory-information-system',
    index: 8,
    name: 'Laboratory Information System',
    category: 'Diagnostics & Support',
    availability: 'available_prototype',
    shortDescription: 'End-to-end diagnostic workflow spanning test orders, specimen collection, barcode references, and report release.',
    features: ['Doctor-ordered test queue', 'Sample collection & barcode ID', 'Technician result entry', 'Pathologist validation step'],
    workflowSummary: 'Lab orders move through collection, barcoding, technical processing, pathologist review, and authorized release.',
    previewKind: 'lab',
    iconName: 'FlaskConical',
  },
  {
    id: 'pharmacy-management',
    index: 9,
    name: 'Pharmacy Management',
    category: 'Diagnostics & Support',
    availability: 'available_prototype',
    shortDescription: 'Prescription queue review, batch stock visibility, dispensing tracking, and expiry awareness.',
    features: ['Dispensing order queue', 'Batch and expiry logging', 'Low-stock visibility indicators', 'Pharmacy billing sync'],
    workflowSummary: 'Pharmacists receive issued prescriptions, verify available batches, log dispensing, and pass items to billing.',
    previewKind: 'pharmacy',
    iconName: 'Pill',
  },
  {
    id: 'inventory-central-store',
    index: 10,
    name: 'Inventory & Central Store',
    category: 'Finance & Operations',
    availability: 'available_prototype',
    shortDescription: 'Stock ledgers for medical consumables, department indents, supplier records, and purchase workflows.',
    features: ['Consumable stock ledger', 'Department indent requests', 'Supplier directory', 'Stock movement log'],
    workflowSummary: 'Central stores receive replenishment requests from departments and record issued consumables consistently.',
    previewKind: 'pharmacy',
    iconName: 'Package',
  },
  {
    id: 'ipd-bed-management',
    index: 11,
    name: 'IPD & Bed Management',
    category: 'Clinical Care',
    availability: 'available_prototype',
    shortDescription: 'Inpatient admission records, ward maps, bed allocation status, transfers, and discharge tracking.',
    features: ['Ward and room directory', 'Bed status visibility', 'Admission and transfer logs', 'Discharge checklist workflow'],
    workflowSummary: 'Teams coordinate admissions, track available beds across wards, monitor care progression, and close discharges cleanly.',
    previewKind: 'ipd',
    iconName: 'BedDouble',
  },
  {
    id: 'nursing-management',
    index: 12,
    name: 'Nursing Management',
    category: 'Clinical Care',
    availability: 'available_prototype',
    shortDescription: 'Shift handovers, vitals charting, medication administration logs, and bedside task lists.',
    features: ['Vitals recording timelines', 'Doctor order task list', 'Nursing shift notes', 'Ward handover clarity'],
    workflowSummary: 'Nurses monitor assigned inpatient beds, carry out documented orders, and maintain structured shift continuity.',
    previewKind: 'ipd',
    iconName: 'HeartPulse',
  },
  {
    id: 'emergency-department',
    index: 13,
    name: 'Emergency Department',
    category: 'Clinical Care',
    availability: 'available_prototype',
    shortDescription: 'Rapid triage registration, priority classification, stabilization notes, and inpatient escalation.',
    features: ['Fast-track emergency intake', 'Triage category tracking', 'Escalation to ICU / IPD', 'Emergency observation log'],
    workflowSummary: 'Emergency teams record critical arrivals rapidly and hand off stabilized patients to wards, ICU, or discharge.',
    previewKind: 'ipd',
    iconName: 'Siren',
  },
  {
    id: 'icu-management',
    index: 14,
    name: 'ICU Management',
    category: 'Clinical Care',
    availability: 'available_prototype',
    shortDescription: 'High-acuity bed tracking, frequent observation entries, specialist consults, and monitoring logs.',
    features: ['Critical bed overview', 'High-frequency vitals entry', 'Care team coordination notes', 'Step-down transfer tracking'],
    workflowSummary: 'Dedicated critical care teams keep structured bedside logs and coordinate transfers back to general wards.',
    previewKind: 'ipd',
    iconName: 'Activity',
  },
  {
    id: 'operation-theatre',
    index: 15,
    name: 'Operation Theatre',
    category: 'Clinical Care',
    availability: 'available_prototype',
    shortDescription: 'OT suite scheduling, pre-operative checklists, surgical team rosters, and post-op handover logs.',
    features: ['Theatre schedule board', 'Pre-op checklist workflow', 'Surgical team assignment', 'Post-op recovery log'],
    workflowSummary: 'Coordinators manage theatre slots while surgical and nursing teams document checklists and post-operative notes.',
    previewKind: 'ipd',
    iconName: 'Scissors',
  },
  {
    id: 'radiology',
    index: 16,
    name: 'Radiology',
    category: 'Diagnostics & Support',
    availability: 'available_prototype',
    shortDescription: 'Imaging order queues, modality scheduling, radiologist reporting workflow, and report release.',
    features: ['Imaging requisition queue', 'Modality scheduling view', 'Structured report drafting', 'Authorized report publishing'],
    workflowSummary: 'Radiology requests flow from clinician ordering through modality scheduling, reporting, and attachment to the patient chart.',
    previewKind: 'lab',
    iconName: 'Scan',
  },
  {
    id: 'blood-bank',
    index: 17,
    name: 'Blood Bank',
    category: 'Diagnostics & Support',
    availability: 'planned_roadmap',
    shortDescription: 'Donor registry, component inventory tracking, cross-match logs, and transfusion request workflows.',
    features: ['Component stock ledger', 'Blood group tracking', 'Cross-match request logs', 'Expiry alerts'],
    workflowSummary: 'Planned expansion module for structured blood bank inventory, donor screening records, and safe issue logs.',
    previewKind: 'lab',
    iconName: 'Droplets',
  },
  {
    id: 'billing-financial-management',
    index: 18,
    name: 'Billing & Financial Management',
    category: 'Finance & Operations',
    availability: 'available_prototype',
    shortDescription: 'Consolidated OPD/IPD billing lines, invoice generation, payment tracking, and department charge capture.',
    features: ['OPD & IPD invoice drafting', 'Service & pharmacy line sync', 'Payment receipt tracking', 'Outstanding dues summary'],
    workflowSummary: 'Charges from consultations, diagnostics, pharmacy, and ward stays roll into structured invoices for billing teams.',
    previewKind: 'billing',
    iconName: 'Receipt',
  },
  {
    id: 'insurance-tpa',
    index: 19,
    name: 'Insurance & TPA',
    category: 'Finance & Operations',
    availability: 'planned_roadmap',
    shortDescription: 'Claim documentation packets, pre-authorization tracking, payer directories, and settlement workflows.',
    features: ['Pre-auth status board', 'Payer checklist templates', 'Claim query tracking', 'Settlement reconciliation'],
    workflowSummary: 'Planned roadmap workflow designed to organize hospital cashless claims and TPA communication records.',
    previewKind: 'billing',
    iconName: 'ShieldCheck',
  },
  {
    id: 'telemedicine',
    index: 20,
    name: 'Telemedicine',
    category: 'Clinical Care',
    availability: 'available_prototype',
    shortDescription: 'Remote consultation scheduling, virtual visit intake, consent confirmation, and follow-up note capture.',
    features: ['Remote appointment slots', 'Patient intake summary', 'Consent confirmation step', 'Post-call e-prescription'],
    workflowSummary: 'Supports scheduled remote consultations connected to the same patient record and follow-up schedule.',
    previewKind: 'portal',
    iconName: 'Video',
  },
  {
    id: 'patient-portal',
    index: 21,
    name: 'Patient Portal',
    category: 'Clinical Care',
    availability: 'available_prototype',
    shortDescription: 'Patient-facing view for appointments, released diagnostic reports, prescriptions, and privacy consent.',
    features: ['Appointment overview', 'Released lab & imaging reports', 'Prescription history view', 'Privacy & consent controls'],
    workflowSummary: 'Patients securely review released records, track appointments, and submit data rights or consent requests.',
    previewKind: 'portal',
    iconName: 'Smartphone',
  },
  {
    id: 'ai-assisted-clinical-documentation',
    index: 22,
    name: 'AI-Assisted Clinical Documentation',
    category: 'Intelligence & Compliance',
    availability: 'available_prototype',
    shortDescription: 'Assistive drafting helpers that organize clinical notes and administrative summaries for human clinician review.',
    features: ['Structured draft formatting', 'Clinician-in-the-loop review', 'Administrative text assistance', 'No autonomous diagnosis'],
    workflowSummary: 'Generates structured drafts strictly for review, editing, and approval by authorized healthcare professionals.',
    previewKind: 'clinical',
    iconName: 'Sparkles',
  },
  {
    id: 'hospital-analytics',
    index: 23,
    name: 'Hospital Analytics',
    category: 'Intelligence & Compliance',
    availability: 'available_prototype',
    shortDescription: 'Executive visibility into OPD/IPD volume trends, bed occupancy, department load, and billing summaries.',
    features: ['OPD & IPD trend charts', 'Department activity breakdown', 'Bed occupancy snapshots', 'Revenue collection summaries'],
    workflowSummary: 'Hospital owners and administrators review operational patterns through clean dashboards built on recorded workflow data.',
    previewKind: 'analytics',
    iconName: 'BarChart3',
  },
  {
    id: 'hr-payroll',
    index: 24,
    name: 'HR & Payroll',
    category: 'Finance & Operations',
    availability: 'available_prototype',
    shortDescription: 'Staff profiles, shift scheduling records, attendance logs, leave tracking, and payroll preparation views.',
    features: ['Staff directory & credentials', 'Department shift rosters', 'Leave request workflow', 'Payroll summary records'],
    workflowSummary: 'Supports HR teams in organizing medical and administrative personnel schedules and compensation records.',
    previewKind: 'dashboard',
    iconName: 'UserCheck',
  },
  {
    id: 'compliance-governance',
    index: 25,
    name: 'Compliance & Governance',
    category: 'Intelligence & Compliance',
    availability: 'available_prototype',
    shortDescription: 'Workflow tooling for privacy notices, patient consent tracking, FHIR R4 export checks, and ABDM readiness.',
    features: ['Consent & notice workflows', 'Patient data rights log', 'FHIR R4 structure validation', 'ABDM readiness screens'],
    workflowSummary: 'Provides structured governance tooling aligned with compliance readiness direction pending formal external certification.',
    previewKind: 'compliance',
    iconName: 'Scale',
  },
  {
    id: 'audit-management',
    index: 26,
    name: 'Audit Management',
    category: 'Intelligence & Compliance',
    availability: 'available_prototype',
    shortDescription: 'Chronological operational audit logs tracking role actions, record updates, and governance review.',
    features: ['Action history logging', 'Actor & role attribution', 'Timestamped review feed', 'Filterable audit explorer'],
    workflowSummary: 'Maintains transparent records of key administrative and clinical workflow transitions for internal review.',
    previewKind: 'compliance',
    iconName: 'FileSearch',
  },
  {
    id: 'housekeeping-support-operations',
    index: 27,
    name: 'Housekeeping & Support Operations',
    category: 'Finance & Operations',
    availability: 'planned_roadmap',
    shortDescription: 'Room turnaround coordination, sanitation checklists, ward task assignment, and maintenance requests.',
    features: ['Bed turnaround checklist', 'Cleaning shift logs', 'Maintenance ticketing', 'Ward readiness confirmation'],
    workflowSummary: 'Planned operational extension linking bed discharge directly to housekeeping turnaround readiness.',
    previewKind: 'ipd',
    iconName: 'ClipboardCheck',
  },
  {
    id: 'biomedical-management',
    index: 28,
    name: 'Biomedical Management',
    category: 'Diagnostics & Support',
    availability: 'planned_roadmap',
    shortDescription: 'Medical equipment asset registry, preventive maintenance schedules, calibration logs, and service tickets.',
    features: ['Equipment asset ledger', 'Calibration due reminders', 'Breakdown ticket log', 'Vendor AMC records'],
    workflowSummary: 'Planned module for tracking diagnostic and clinical device readiness across hospital departments.',
    previewKind: 'analytics',
    iconName: 'Wrench',
  },
  {
    id: 'dietary-cssd',
    index: 29,
    name: 'Dietary & CSSD',
    category: 'Diagnostics & Support',
    availability: 'planned_roadmap',
    shortDescription: 'Inpatient meal plan coordination and sterile instrument sterilization cycle logging.',
    features: ['Diet order coordination', 'Allergy flag visibility', 'CSSD tray cycle logs', 'Autoclave tracking records'],
    workflowSummary: 'Planned support workflows covering nutrition scheduling and sterile supply tracking.',
    previewKind: 'ipd',
    iconName: 'Utensils',
  },
  {
    id: 'reports-data-quality',
    index: 30,
    name: 'Reports & Data Quality',
    category: 'Intelligence & Compliance',
    availability: 'available_prototype',
    shortDescription: 'Structured operational report exports, record completeness checks, and data hygiene reviews.',
    features: ['Department summary exports', 'Missing field checks', 'Date-range report filtering', 'Structured CSV / FHIR views'],
    workflowSummary: 'Helps hospital leadership export clean operational summaries and spot incomplete documentation early.',
    previewKind: 'analytics',
    iconName: 'FileSpreadsheet',
  },
];

export const BEFORE_AFTER_ITEMS = [
  {
    id: 'records',
    area: 'Patient Records',
    before: 'Paper-based patient files stacked across cabinets with slow manual lookup.',
    after: 'Digital patient registration and centralized longitudinal records accessible by role.',
  },
  {
    id: 'appointments',
    area: 'Appointments & OPD',
    before: 'Manual appointment registers leading to scheduling overlaps and front-desk delays.',
    after: 'Organized doctor slots, digital appointment queues, and structured OPD check-in flows.',
  },
  {
    id: 'departments',
    area: 'Department Coordination',
    before: 'Disconnected clinical, lab, pharmacy, and ward teams passing handwritten slips.',
    after: 'Connected department workflows sharing authorized updates along the patient journey.',
  },
  {
    id: 'retrieval',
    area: 'Record Retrieval',
    before: 'Difficult retrieval of past prescriptions, discharge summaries, and diagnostic results.',
    after: 'Centralized patient information organized by visit date, order, and document type.',
  },
  {
    id: 'billing',
    area: 'Billing & Finance',
    before: 'Scattered billing sheets requiring manual reconciliation across OPD, lab, and pharmacy.',
    after: 'Integrated billing workflows rolling service lines into structured invoices and receipts.',
  },
  {
    id: 'visibility',
    area: 'Management Visibility',
    before: 'Limited hospital performance visibility relying on delayed end-of-month spreadsheets.',
    after: 'Hospital owner analytics summarizing occupancy, OPD/IPD volume, and billing activity.',
  },
  {
    id: 'inventory',
    area: 'Pharmacy & Inventory',
    before: 'Manual inventory tracking with late visibility into low stock or approaching expiries.',
    after: 'Pharmacy and central store workflows recording batches, indents, and stock movements.',
  },
  {
    id: 'communication',
    area: 'Access & Communication',
    before: 'Fragmented internal updates via phone calls and informal chat threads.',
    after: 'Role-based departmental access keeping authorized teams aligned inside one platform.',
  },
  {
    id: 'workload',
    area: 'Administrative Load',
    before: 'Heavy repetitive data entry across reception, nursing stations, and accounts.',
    after: 'Centralized operational visibility structured around shared, reusable patient data.',
  },
];

export interface WorkflowStage {
  id: string;
  label: string;
  role: string;
  summary: string;
  dataHandoff: string;
  moduleRef: string;
}

export interface WorkflowJourney {
  id: 'patient' | 'ipd' | 'lab';
  title: string;
  subtitle: string;
  stages: WorkflowStage[];
}

export const WORKFLOW_JOURNEYS: WorkflowJourney[] = [
  {
    id: 'patient',
    title: 'Patient Journey (OPD)',
    subtitle: 'From initial registration through consultation, diagnostics, pharmacy, billing, and follow-up.',
    stages: [
      { id: 'reg', label: 'Patient Registration', role: 'Receptionist', summary: 'Capture demographics, contact information, unique ID, and initial privacy consent.', dataHandoff: 'Creates central patient record', moduleRef: 'Patient Management' },
      { id: 'appt', label: 'Appointment Booking', role: 'Reception / Portal', summary: 'Allocate doctor slot, department, and visit type (new or returning).', dataHandoff: 'Assigns OPD queue slot', moduleRef: 'OPD & Appointment Management' },
      { id: 'recp', label: 'Reception Check-In', role: 'Receptionist', summary: 'Confirm arrival, collect initial registration fees, and mark patient ready.', dataHandoff: 'Updates doctor queue status', moduleRef: 'OPD & Appointment Management' },
      { id: 'doc', label: 'Doctor Consultation', role: 'Doctor', summary: 'Review patient history, assess symptoms, and conduct structured consultation.', dataHandoff: 'Opens encounter timeline', moduleRef: 'Doctor Dashboard' },
      { id: 'emr', label: 'Clinical Documentation', role: 'Doctor', summary: 'Record vitals, clinical observations, diagnosis notes, and e-prescription.', dataHandoff: 'Links notes & draft orders', moduleRef: 'EMR & E-Prescription' },
      { id: 'diag', label: 'Lab / Radiology', role: 'Lab / Radiology', summary: 'Receive digital diagnostic requisitions, process tests, and publish validated reports.', dataHandoff: 'Attaches released reports', moduleRef: 'LIS & Radiology' },
      { id: 'pharm', label: 'Pharmacy', role: 'Pharmacist', summary: 'Dispense prescribed medication batches and record issued quantities.', dataHandoff: 'Posts pharmacy charge lines', moduleRef: 'Pharmacy Management' },
      { id: 'bill', label: 'Billing', role: 'Billing Executive', summary: 'Generate consolidated receipt combining consultation, diagnostics, and pharmacy.', dataHandoff: 'Closes visit financial ledger', moduleRef: 'Billing & Financial Management' },
      { id: 'follow', label: 'Follow-up', role: 'Care Team / Patient', summary: 'Schedule next review date and make released reports visible in Patient Portal.', dataHandoff: 'Queues upcoming reminder', moduleRef: 'Patient Portal' },
    ],
  },
  {
    id: 'ipd',
    title: 'IPD Journey (Inpatient)',
    subtitle: 'Coordinated inpatient stay from admission and bed allocation through discharge and final billing.',
    stages: [
      { id: 'admit', label: 'Patient Admission', role: 'Reception / Admitting', summary: 'Record admission basis, attending specialist, emergency contact, and consent.', dataHandoff: 'Opens inpatient episode', moduleRef: 'IPD & Bed Management' },
      { id: 'bed', label: 'Bed Allocation', role: 'Ward Coordinator', summary: 'Assign available ward, room, and bed category with live status tracking.', dataHandoff: 'Updates ward occupancy map', moduleRef: 'IPD & Bed Management' },
      { id: 'orders', label: 'Doctor Orders', role: 'Attending Doctor', summary: 'Issue inpatient medication schedules, lab investigations, and nursing instructions.', dataHandoff: 'Routes tasks to nurse & lab', moduleRef: 'EMR & Clinical Documentation' },
      { id: 'nurse', label: 'Nursing Care', role: 'Nurse', summary: 'Log periodic vitals, carry out orders, and record structured shift handovers.', dataHandoff: 'Updates bedside chart', moduleRef: 'Nursing Management' },
      { id: 'labpharm', label: 'Laboratory / Pharmacy', role: 'Lab & Pharmacy', summary: 'Process inpatient diagnostic orders and ward-level medication indents.', dataHandoff: 'Links results & ward charges', moduleRef: 'LIS & Pharmacy' },
      { id: 'monitor', label: 'Clinical Monitoring', role: 'Doctor / ICU Team', summary: 'Track recovery trajectory, specialist consults, or escalation to critical care.', dataHandoff: 'Logs daily progress notes', moduleRef: 'ICU Management' },
      { id: 'disch', label: 'Discharge', role: 'Doctor / Admin', summary: 'Prepare structured discharge summary, follow-up plan, and release bed for turnaround.', dataHandoff: 'Publishes discharge record', moduleRef: 'IPD & Bed Management' },
      { id: 'finalbill', label: 'Final Billing', role: 'Billing Executive', summary: 'Reconcile room stay, procedures, diagnostics, and pharmacy into final invoice.', dataHandoff: 'Closes episode account', moduleRef: 'Billing & Financial Management' },
    ],
  },
  {
    id: 'lab',
    title: 'Laboratory Journey',
    subtitle: 'Traceable specimen lifecycle from diagnostic requisition to validated report release.',
    stages: [
      { id: 'order', label: 'Test Order', role: 'Doctor', summary: 'Clinician selects diagnostic panel or individual investigation during encounter.', dataHandoff: 'Appears in lab worklist', moduleRef: 'EMR & LIS' },
      { id: 'sample', label: 'Sample Collection', role: 'Phlebotomist / Nurse', summary: 'Verify patient identity, collect required specimen type, and record collection time.', dataHandoff: 'Marks sample collected', moduleRef: 'Laboratory Information System' },
      { id: 'barcode', label: 'Barcode', role: 'Lab Desk', summary: 'Assign unique barcode reference ID linking physical sample to patient order.', dataHandoff: 'Prevents sample mismatch', moduleRef: 'Laboratory Information System' },
      { id: 'tech', label: 'Technician', role: 'Lab Technician', summary: 'Run requested analysis and enter structured observed values against reference ranges.', dataHandoff: 'Moves to validation queue', moduleRef: 'Laboratory Information System' },
      { id: 'path', label: 'Pathologist Validation', role: 'Pathologist', summary: 'Review entered results, verify clinical consistency, and approve report sign-off.', dataHandoff: 'Locks validated values', moduleRef: 'Laboratory Information System' },
      { id: 'release', label: 'Report Release', role: 'LIS System', summary: 'Publish authorized diagnostic report to doctor workspace and patient portal.', dataHandoff: 'Triggers clinician review', moduleRef: 'Patient Portal & Doctor Dashboard' },
    ],
  },
];

export interface RoleDefinition {
  id: string;
  role: string;
  group: 'Leadership' | 'Clinical' | 'Diagnostics' | 'Operations';
  summary: string;
  branchScope: string;
  permissions: {
    patients: 'Full' | 'Read' | 'Scoped' | 'None';
    clinicalNotes: 'Full' | 'Read' | 'Scoped' | 'None';
    diagnostics: 'Full' | 'Read' | 'Scoped' | 'None';
    pharmacy: 'Full' | 'Read' | 'Scoped' | 'None';
    billing: 'Full' | 'Read' | 'Scoped' | 'None';
    analytics: 'Full' | 'Read' | 'Scoped' | 'None';
    adminConfig: 'Full' | 'Read' | 'Scoped' | 'None';
  };
}

export const HOSPITAL_ROLES: RoleDefinition[] = [
  {
    id: 'owner',
    role: 'Hospital Owner',
    group: 'Leadership',
    summary: 'Cross-branch executive oversight, revenue summaries, occupancy visibility, and governance review.',
    branchScope: 'All assigned branches',
    permissions: { patients: 'Read', clinicalNotes: 'Read', diagnostics: 'Read', pharmacy: 'Read', billing: 'Full', analytics: 'Full', adminConfig: 'Full' },
  },
  {
    id: 'admin',
    role: 'Hospital Administrator',
    group: 'Leadership',
    summary: 'Department configuration, user role provisioning, schedule coordination, and audit log oversight.',
    branchScope: 'Branch or multi-branch',
    permissions: { patients: 'Full', clinicalNotes: 'Read', diagnostics: 'Read', pharmacy: 'Read', billing: 'Full', analytics: 'Full', adminConfig: 'Full' },
  },
  {
    id: 'doctor',
    role: 'Doctor',
    group: 'Clinical',
    summary: 'Outpatient and inpatient consultation workspace, EMR notes, e-prescriptions, and order review.',
    branchScope: 'Assigned departments',
    permissions: { patients: 'Scoped', clinicalNotes: 'Full', diagnostics: 'Scoped', pharmacy: 'Read', billing: 'None', analytics: 'Scoped', adminConfig: 'None' },
  },
  {
    id: 'receptionist',
    role: 'Receptionist',
    group: 'Operations',
    summary: 'Patient registration, appointment booking, OPD token check-in, and admission intake.',
    branchScope: 'Assigned branch',
    permissions: { patients: 'Full', clinicalNotes: 'None', diagnostics: 'None', pharmacy: 'None', billing: 'Scoped', analytics: 'None', adminConfig: 'None' },
  },
  {
    id: 'nurse',
    role: 'Nurse',
    group: 'Clinical',
    summary: 'Ward monitoring, vitals entry, execution of doctor orders, and shift handover notes.',
    branchScope: 'Assigned wards',
    permissions: { patients: 'Scoped', clinicalNotes: 'Scoped', diagnostics: 'Read', pharmacy: 'Scoped', billing: 'None', analytics: 'None', adminConfig: 'None' },
  },
  {
    id: 'lab-tech',
    role: 'Laboratory Technician',
    group: 'Diagnostics',
    summary: 'Specimen collection tracking, barcode assignment, and structured test result entry.',
    branchScope: 'Assigned lab',
    permissions: { patients: 'Scoped', clinicalNotes: 'None', diagnostics: 'Full', pharmacy: 'None', billing: 'None', analytics: 'None', adminConfig: 'None' },
  },
  {
    id: 'pathologist',
    role: 'Pathologist',
    group: 'Diagnostics',
    summary: 'Validation, review, and authorized sign-off release of laboratory diagnostic reports.',
    branchScope: 'Assigned lab',
    permissions: { patients: 'Scoped', clinicalNotes: 'Read', diagnostics: 'Full', pharmacy: 'None', billing: 'None', analytics: 'Scoped', adminConfig: 'None' },
  },
  {
    id: 'pharmacist',
    role: 'Pharmacist',
    group: 'Operations',
    summary: 'E-prescription review, batch dispensing, expiry monitoring, and stock movement updates.',
    branchScope: 'Assigned pharmacy',
    permissions: { patients: 'Scoped', clinicalNotes: 'None', diagnostics: 'None', pharmacy: 'Full', billing: 'Scoped', analytics: 'None', adminConfig: 'None' },
  },
  {
    id: 'billing',
    role: 'Billing Executive',
    group: 'Operations',
    summary: 'OPD/IPD invoice generation, payment receipts, dues tracking, and department charge reconciliation.',
    branchScope: 'Assigned branch',
    permissions: { patients: 'Scoped', clinicalNotes: 'None', diagnostics: 'Read', pharmacy: 'Read', billing: 'Full', analytics: 'Scoped', adminConfig: 'None' },
  },
  {
    id: 'hr',
    role: 'HR',
    group: 'Operations',
    summary: 'Staff directory, department shift rosters, attendance records, and payroll workflows.',
    branchScope: 'Branch or group',
    permissions: { patients: 'None', clinicalNotes: 'None', diagnostics: 'None', pharmacy: 'None', billing: 'None', analytics: 'Scoped', adminConfig: 'Scoped' },
  },
  {
    id: 'inventory',
    role: 'Inventory Manager',
    group: 'Operations',
    summary: 'Central store consumables ledger, supplier directory, and department indent fulfillment.',
    branchScope: 'Assigned store',
    permissions: { patients: 'None', clinicalNotes: 'None', diagnostics: 'None', pharmacy: 'Scoped', billing: 'None', analytics: 'Scoped', adminConfig: 'None' },
  },
  {
    id: 'radiology',
    role: 'Radiology Staff',
    group: 'Diagnostics',
    summary: 'Imaging modality schedules, study requisitions, structured reporting, and release.',
    branchScope: 'Assigned radiology unit',
    permissions: { patients: 'Scoped', clinicalNotes: 'Read', diagnostics: 'Full', pharmacy: 'None', billing: 'None', analytics: 'None', adminConfig: 'None' },
  },
  {
    id: 'icu',
    role: 'ICU Staff',
    group: 'Clinical',
    summary: 'High-acuity bed charts, frequent vitals capture, care notes, and step-down transfer logs.',
    branchScope: 'Assigned ICU unit',
    permissions: { patients: 'Scoped', clinicalNotes: 'Full', diagnostics: 'Read', pharmacy: 'Scoped', billing: 'None', analytics: 'None', adminConfig: 'None' },
  },
  {
    id: 'authorized-other',
    role: 'Other Authorized Staff',
    group: 'Operations',
    summary: 'Configurable least-privilege access for support operations, auditors, or specialty coordinators.',
    branchScope: 'Assigned unit',
    permissions: { patients: 'None', clinicalNotes: 'None', diagnostics: 'None', pharmacy: 'None', billing: 'None', analytics: 'Read', adminConfig: 'None' },
  },
];

export const PRICING_TIERS = [
  {
    id: 'essential',
    name: 'Essential',
    audience: 'For clinics & small hospitals',
    summary: 'Core digital foundation connecting patient registration, OPD appointments, EMR, and billing.',
    components: [
      'Single branch workspace',
      'Patient & OPD management',
      'Doctor dashboard & e-prescription',
      'Core billing & receipts',
      'Onboarding guidance',
    ],
  },
  {
    id: 'professional',
    name: 'Professional',
    audience: 'For growing multi-specialty hospitals',
    summary: 'Expanded clinical and diagnostic coordination linking wards, lab, pharmacy, and analytics.',
    components: [
      'All Essential workflows',
      'IPD, beds & nursing management',
      'Laboratory & pharmacy modules',
      'Inventory & central store',
      'Owner analytics dashboards',
    ],
    featured: true,
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    audience: 'For multi-branch hospital groups',
    summary: 'Multi-hospital governance, role isolation, operational audit trails, and rollout support.',
    components: [
      'Multi-hospital & branch controls',
      'Department-scoped role access',
      'Emergency, ICU & OT workflows',
      'Compliance-readiness tooling',
      'Dedicated implementation planning',
    ],
  },
  {
    id: 'custom',
    name: 'Custom Hospital Solution',
    audience: 'For bespoke healthcare networks',
    summary: 'Tailored deployment scope covering integrations, data migration, custom modules, and SLAs.',
    components: [
      'Custom module configuration',
      'Legacy data migration scoping',
      'External integration architecture',
      'Staff training program',
      'Tailored support engagement',
    ],
  },
];

export const DEFAULT_FAQS = [
  {
    id: 'faq-1',
    category: 'Product',
    question: 'What is TAQVION HMS?',
    answer: 'TAQVION HMS is a Hospital Management System developed by TAQVION AI & TECHNOLOGY AGENCY to organize patient registration, OPD/IPD care, clinical documentation, diagnostics, pharmacy, billing, and executive reporting inside one connected web platform.',
    sortOrder: 1,
  },
  {
    id: 'faq-2',
    category: 'Architecture',
    question: 'How does the current prototype differ from production deployment?',
    answer: 'The current publicly accessible preview runs as a responsive Progressive Web App built with React, TypeScript, Vite, Tailwind CSS, Zustand, and Workbox using browser-side prototype data architecture. Planned production deployments connect hardened cloud backend infrastructure, managed databases, identity providers, and formal compliance validation.',
    sortOrder: 2,
  },
  {
    id: 'faq-3',
    category: 'Compliance',
    question: 'Is TAQVION HMS formally ABDM or DPDP certified?',
    answer: 'No. TAQVION HMS includes compliance-readiness workflow tooling—such as privacy notices, patient consent workflows, data rights handling, FHIR R4 structural export validation, and ABDM readiness screens—but does not claim ABDM certification, DPDP certification, or full legal compliance. External integrations and formal certifications remain subject to completion.',
    sortOrder: 3,
  },
  {
    id: 'faq-4',
    category: 'Pricing',
    question: 'How is TAQVION HMS priced?',
    answer: 'TAQVION HMS projects start from ₹1,50,000 onwards. Final project pricing depends on hospital requirements, agreed implementation scope, selected departments, and any optional services. Details such as GST, customization, hosting, training, data migration, annual support, and third-party integrations are confirmed clearly in your written quotation.',
    sortOrder: 4,
  },
  {
    id: 'faq-5',
    category: 'AI Features',
    question: 'Does TAQVION HMS make autonomous medical diagnoses?',
    answer: 'No. AI-assisted features in TAQVION HMS are strictly positioned as assistive documentation and administrative drafting tools. All clinical decisions, prescriptions, and final notes remain under the authority and review of qualified healthcare professionals.',
    sortOrder: 5,
  },
];

export const VERIFIED_CONTACT = {
  websiteUrl: 'https://taqvionhms.site',
  websiteLabel: 'taqvionhms.site',
  whatsappNumber: '7487861240',
  whatsappHref: 'https://wa.me/917487861240',
  phoneNumber: '8460768898',
  phoneHref: 'tel:+918460768898',
  email: 'taqvion91@gmail.com',
  emailHref: 'mailto:taqvion91@gmail.com',
} as const;

export const DEFAULT_ANNOUNCEMENTS = [
  {
    id: 'ann-1',
    text: 'TAQVION HMS · SPECIALIZED HOSPITAL MANAGEMENT SOFTWARE',
    linkUrl: '#modules',
    sortOrder: 1,
    enabled: true,
    status: 'published' as const,
  },
  {
    id: 'ann-2',
    text: 'PROJECTS STARTING FROM ₹1,50,000 ONWARDS — WRITTEN SCOPE & QUOTATION',
    linkUrl: '#pricing',
    sortOrder: 2,
    enabled: true,
    status: 'published' as const,
  },
  {
    id: 'ann-3',
    text: 'EXPLORE VERIFIED PANELS & REQUEST A PERSONAL DEMONSTRATION',
    linkUrl: '#demo',
    sortOrder: 3,
    enabled: true,
    status: 'published' as const,
  },
];

export const REGULATION_DISCLAIMER =
  'This regulatory update is provided for general information and is not legal advice. Applicability depends on the establishment, final rules and notified commencement. Hospitals should consult their relevant authority or legal advisor. TAQVION HMS does not guarantee regulatory compliance.';

export interface RegulationDefault {
  id: string;
  title: string;
  jurisdiction: string;
  documentType: string;
  legalStatus: 'Proposed' | 'Passed' | 'Notified' | 'In force' | 'Superseded';
  category: string;
  summary: string;
  applicability: string;
  sourceUrl: string;
  secondarySourceUrl?: string;
  publicationDate: string;
  lastReviewedDate: string;
  disclaimer: string;
  relatedPanels: string[];
  status: 'draft' | 'published' | 'archived';
}

export const DEFAULT_REGULATIONS: RegulationDefault[] = [
  {
    id: 'mh-clinical-establishments-bill-2026',
    title: 'Maharashtra Clinical Establishments (Registration and Regulation) Bill, 2026',
    jurisdiction: 'Maharashtra, India',
    documentType: 'Legislative Bill (Passed by both Houses)',
    legalStatus: 'Passed',
    category: 'Clinical establishment registration',
    summary:
      'Passed by the Maharashtra Legislative Assembly on 16 December 2026 and by the Maharashtra Legislative Council on 17 December 2026. The proposed framework addresses registration, records, reporting, and healthcare transparency—including Section 11 provisions on displaying and publishing service rates in Marathi, Hindi, and English, itemized billing with detailed breakup, and Joint Committee discussion regarding establishments having their own websites. Assent and commencement notification should be verified before treating provisions as in force.',
    applicability:
      'Applies subject to final statutory rules, exemptions, establishment categories, and notified commencement date. This update does not mean every hospital or clinic must purchase commercial software or immediately build a website.',
    sourceUrl:
      'https://mls.org.in/council-bill/2026/%E0%A4%B5%E0%A4%BF%E0%A4%A7%E0%A4%BE%E0%A4%A8%E0%A4%B8%E0%A4%AD%E0%A5%87%E0%A4%9A%E0%A5%80%20%E0%A4%B8%E0%A4%A8%20%E0%A5%A8%E0%A5%A6%E0%A5%A8%E0%A5%AC%20%E0%A4%9A%E0%A5%80%20%E0%A4%B5%E0%A4%BF%E0%A4%A7%E0%A4%BE%E0%A4%A8%E0%A4%AA%E0%A4%B0%E0%A4%BF%E0%A4%B7%E0%A4%A6%E0%A5%87%E0%A4%A8%E0%A5%87%20%E0%A4%B8%E0%A4%82%E0%A4%AE%E0%A4%A4%20%E0%A4%95%E0%A5%87%E0%A4%B2%E0%A5%87%E0%A4%B2%E0%A5%80%20%E0%A4%B5%E0%A4%BF%E0%A4%A7%E0%A5%87%E0%A4%AF%E0%A4%95%E0%A5%87/%E0%A4%B5%E0%A4%BF.%20%E0%A4%B8.%20%E0%A4%95%E0%A5%8D%E0%A4%B0.%20%E0%A5%AB%E0%A5%A7/%E0%A4%B5%E0%A4%BF.%20%E0%A4%B8.%20%E0%A4%95%E0%A5%8D%E0%A4%B0.%20%E0%A5%AB%E0%A5%A7%20%E0%A4%87%E0%A4%82%E0%A4%97%E0%A5%8D%E0%A4%B0%E0%A4%9C%E0%A5%80.pdf',
    secondarySourceUrl:
      'https://prsindia.org/files/bills_acts/bills_states/maharashtra/2026/Joint_Committee_Report.pdf',
    publicationDate: 'December 2026',
    lastReviewedDate: 'December 28, 2026',
    disclaimer: REGULATION_DISCLAIMER,
    relatedPanels: ['Billing', 'Patient Management', 'Hospital Administration'],
    status: 'published',
  },
];

export const REGULATION_CATEGORIES = [
  'Clinical establishment registration',
  'Medical record management',
  'Billing transparency',
  'Patient rights',
  'Digital personal data protection',
  'Applicable digital health requirements',
] as const;

export const VALUE_PILLARS = [
  {
    title: 'Specialized hospital workflow focus',
    description: 'Structured specifically around clinical, diagnostic, reception, pharmacy, and billing handoffs rather than generic office templates.',
  },
  {
    title: 'Department-wise software presentation',
    description: 'Each hospital unit sees clear, role-appropriate screens organized around real daily tasks.',
  },
  {
    title: 'Defined project scope',
    description: 'Modules, deliverables, and boundaries are agreed in writing before implementation begins.',
  },
  {
    title: 'Structured implementation discussion',
    description: 'Review facility requirements, workflow priorities, and rollout sequencing directly with the TAQVION team.',
  },
  {
    title: 'Agreed deliverables',
    description: 'Clear demonstration of agreed functionality against documented project expectations.',
  },
  {
    title: 'Transparent project communication',
    description: 'Direct communication channels for quotation clarification, change requests, and milestone updates.',
  },
  {
    title: 'Documented support terms',
    description: 'Support scope, service hours, and post-handover terms are recorded clearly in the written agreement.',
  },
  {
    title: 'Personalized product demonstration',
    description: 'Walk through actual TAQVION HMS workflows aligned with your hospital type prior to commitment.',
  },
] as const;

export const COMMITMENT_ITEMS = [
  'Written quotation before project initiation',
  'Defined project scope specifying included modules',
  'Agreed implementation milestones',
  'Demonstration of agreed functionality',
  'Transparent change-request process for additional scope',
  'Documented support conditions and escalation paths',
  'Acceptance and warranty terms where contractually offered',
] as const;

export const PRICING_SCOPE_CHECKLIST = [
  'GST applicability (included or extra)',
  'Custom workflow modifications',
  'Cloud hosting & infrastructure setup',
  'Staff onboarding & role-based training',
  'Legacy data migration scoping',
  'Annual maintenance & support terms',
  'Third-party integrations',
  'One-time vs recurring licensing structure',
] as const;

export const INTEREST_MODULE_OPTIONS = HMS_MODULES.slice(0, 26).map((m) => m.name);

export const HOSPITAL_TYPES = [
  'Single Clinic',
  'Multi-Specialty Hospital',
  'Nursing Home',
  'Diagnostic Center',
  'Hospital Chain / Group',
  'Super-Specialty Hospital',
  'Other',
] as const;

export const DEFAULT_BEFORE_POINTS = [
  'Separate registers across reception and departments',
  'Manual patient lookup and repeated data entry',
  'Disconnected information between clinical desks',
  'Manual appointment coordination and queues',
  'Scattered billing workflows across services',
  'Department communication difficulties',
  'Manual follow-ups and record retrieval delays',
  'Limited operational visibility for hospital owners',
];

export const DEFAULT_AFTER_POINTS = [
  'Structured digital patient registration',
  'Organized department workflows by role',
  'Centralized software experience where supported',
  'Digital appointment booking where available',
  'Structured billing workflows and receipts',
  'Accessible visit records where supported',
  'Clearer operational visibility across departments',
  'Coordinated hospital workflows inside one system',
];

