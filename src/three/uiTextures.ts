import * as THREE from 'three';

export type ScreenKind =
  | 'admin'
  | 'doctor'
  | 'reception'
  | 'laboratory'
  | 'pharmacy'
  | 'billing'
  | 'analytics'
  | 'telemedicine'
  | 'patient'
  | 'inpatient';

interface ScreenSpec {
  title: string;
  subtitle: string;
  sidebarActive: string;
  kpis: [string, string, string][];
  rows: [string, string, string][];
  chartLabel: string;
  accent?: string;
}

const SCREEN_SPECS: Record<ScreenKind, ScreenSpec> = {
  admin: {
    title: 'Hospital Operations Overview',
    subtitle: 'Connected Departments · Illustrative UI',
    sidebarActive: 'Dashboard',
    kpis: [
      ['OPD Queue', '42', 'Scheduled today'],
      ['Active Beds', '68 / 80', 'Multi-ward view'],
      ['Lab Pending', '11', 'In verification'],
      ['Rx Orders', '29', 'Ready to dispense'],
    ],
    rows: [
      ['Cardiology OPD', 'Consultation Active', 'Dr. R. Mehta'],
      ['Central Pathology', 'Sample Barcoded', 'Lab Bench B'],
      ['Main Pharmacy', 'Batch Verified', 'Counter 02'],
      ['Billing Desk', 'Invoice Prepared', 'OPD-2048'],
    ],
    chartLabel: 'Department Activity Distribution',
  },
  doctor: {
    title: 'Doctor EMR Workspace',
    subtitle: 'Clinical Notes & Orders · Illustrative UI',
    sidebarActive: 'Consultations',
    kpis: [
      ['Waiting', '06', 'OPD tokens'],
      ['Signed Notes', '14', 'Reviewed today'],
      ['Lab Results', '04', 'Pending review'],
    ],
    rows: [
      ['Encounter · Demo A', 'Follow-up review', 'Vitals recorded'],
      ['Encounter · Demo B', 'Initial consult', 'History ready'],
      ['Encounter · Demo C', 'Lab correlation', 'Draft note'],
    ],
    chartLabel: 'Consultation Queue Pace',
  },
  reception: {
    title: 'Patient Registration & Queue',
    subtitle: 'Front Desk Intake · Illustrative UI',
    sidebarActive: 'Reception',
    kpis: [
      ['New Intake', '18', 'Registered'],
      ['Tokens Issued', '54', 'Across clinics'],
      ['Follow-Ups', '12', 'Booked slots'],
    ],
    rows: [
      ['Token #12', 'General Medicine', 'Checked In'],
      ['Token #13', 'Orthopedics', 'Waiting'],
      ['Token #14', 'Pediatrics', 'Allocated'],
    ],
    chartLabel: 'Intake Distribution by Hour',
  },
  laboratory: {
    title: 'Laboratory & Diagnostics',
    subtitle: 'Barcode Tracking & Reports · Illustrative UI',
    sidebarActive: 'Lab',
    kpis: [
      ['Collected', '31', 'Barcoded vials'],
      ['Processing', '09', 'Analyzer queue'],
      ['Released', '22', 'Validated reports'],
    ],
    rows: [
      ['CBC Panel · #L-104', 'Biochemistry', 'In Review'],
      ['Lipid Profile · #L-108', 'Automated Run', 'Processing'],
      ['HbA1c · #L-111', 'Pathologist Sign', 'Released'],
    ],
    chartLabel: 'Diagnostic Turnaround Overview',
  },
  pharmacy: {
    title: 'Pharmacy & Inventory',
    subtitle: 'Rx Dispensing & Batch Control · Illustrative UI',
    sidebarActive: 'Pharmacy',
    kpis: [
      ['Pending Rx', '08', 'From Doctor EMR'],
      ['Low Stock', '05', 'Reorder review'],
      ['Batch Alerts', '02', 'Expiry watch'],
    ],
    rows: [
      ['Prescription #RX-412', 'OPD Counter 1', 'Verified'],
      ['Batch #B-8812', 'Main Store', 'Expiry in 45d'],
      ['Prescription #RX-419', 'IPD Ward 2', 'Packing'],
    ],
    chartLabel: 'Dispensing Volume Overview',
  },
  billing: {
    title: 'Billing & Revenue Desk',
    subtitle: 'Unified OPD / IPD & GST · Illustrative UI',
    sidebarActive: 'Billing',
    kpis: [
      ['Invoices', '47', 'Issued today'],
      ['Settled', '39', 'Receipt logged'],
      ['Pending', '08', 'Counter review'],
    ],
    rows: [
      ['Invoice #INV-902', 'OPD + Lab', 'Settled'],
      ['Invoice #INV-905', 'Pharmacy Rx', 'Settled'],
      ['Invoice #INV-909', 'IPD Estimate', 'In Review'],
    ],
    chartLabel: 'Billing Category Split',
  },
  analytics: {
    title: 'Executive Analytics',
    subtitle: 'Operational Visibility · Illustrative UI',
    sidebarActive: 'Analytics',
    kpis: [
      ['Departments', '10', 'Active streams'],
      ['Branches', '03', 'Sample group'],
      ['Reports', '18', 'Export ready'],
    ],
    rows: [
      ['Outpatient Volume', 'Weekly trend', 'Consolidated'],
      ['Bed Occupancy', 'Ward breakdown', 'Monitored'],
      ['Inventory Turnover', 'Batch ledger', 'Updated'],
    ],
    chartLabel: 'Multi-Department Index (Sample)',
  },
  telemedicine: {
    title: 'Telemedicine Suite',
    subtitle: 'Remote Consultation · Illustrative UI',
    sidebarActive: 'Telehealth',
    kpis: [
      ['Sessions', '07', 'Scheduled'],
      ['Active Room', '01', 'Ready status'],
      ['Follow-Ups', '04', 'Digital notes'],
    ],
    rows: [
      ['Slot 11:00', 'Video Check-in', 'Scheduled'],
      ['Slot 11:30', 'Report Review', 'Queued'],
      ['Slot 12:00', 'Post-care Sync', 'Scheduled'],
    ],
    chartLabel: 'Teleconsultation Schedule',
  },
  patient: {
    title: 'Patient Portal',
    subtitle: 'Appointments & Reports · Illustrative UI',
    sidebarActive: 'Portal',
    kpis: [
      ['Upcoming', '01', 'Visit booked'],
      ['Reports', '03', 'Released PDFs'],
    ],
    rows: [
      ['Upcoming Visit', 'OPD Cardiology', 'Tomorrow 10:30'],
      ['Lab Report', 'CBC Panel', 'Ready to view'],
      ['Prescription', 'Visit #204', 'Digital copy'],
    ],
    chartLabel: 'Care Timeline',
  },
  inpatient: {
    title: 'IPD Wards & Beds',
    subtitle: 'Admissions & Nursing · Illustrative UI',
    sidebarActive: 'Wards',
    kpis: [
      ['General Ward', '28 / 32', 'Occupied'],
      ['ICU Beds', '08 / 10', 'Monitored'],
      ['Discharges', '05', 'Planned today'],
    ],
    rows: [
      ['Ward A · Bed 04', 'Vitals Logged', 'Nurse Shift B'],
      ['Ward B · Bed 11', 'Medication Due', 'Queued'],
      ['ICU · Bed 02', 'Round Complete', 'Dr. A. Khan'],
    ],
    chartLabel: 'Ward Occupancy Split',
  },
};

function drawRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.closePath();
}

export function createUiScreenTexture(
  kind: ScreenKind,
  anisotropy = 4,
  width = 1024,
  height = 640
): THREE.CanvasTexture {
  const spec = SCREEN_SPECS[kind];
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  const isPortrait = height > width;

  // Deep navy luminous base
  const bgGrad = ctx.createLinearGradient(0, 0, width, height);
  bgGrad.addColorStop(0, '#040E33');
  bgGrad.addColorStop(1, '#02081F');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Subtle top cyan accent line
  const accentGrad = ctx.createLinearGradient(0, 0, width, 0);
  accentGrad.addColorStop(0, 'rgba(18,217,255,0)');
  accentGrad.addColorStop(0.5, 'rgba(18,217,255,0.85)');
  accentGrad.addColorStop(1, 'rgba(18,217,255,0)');
  ctx.fillStyle = accentGrad;
  ctx.fillRect(0, 0, width, 3);

  const sidebarW = isPortrait ? 0 : Math.round(width * 0.19);

  if (!isPortrait) {
    // Sidebar background
    ctx.fillStyle = 'rgba(255,255,255,0.03)';
    ctx.fillRect(0, 3, sidebarW, height - 3);
    ctx.strokeStyle = 'rgba(18,217,255,0.14)';
    ctx.beginPath();
    ctx.moveTo(sidebarW, 0);
    ctx.lineTo(sidebarW, height);
    ctx.stroke();

    // Brand wordmark
    ctx.fillStyle = '#12D9FF';
    drawRoundRect(ctx, 22, 26, 22, 22, 6);
    ctx.fill();
    ctx.fillStyle = '#020B2D';
    ctx.font = 'bold 13px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('T', 29, 42);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 15px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('TAQVION', 52, 43);

    const navItems = [
      'Dashboard',
      'Consultations',
      'Reception',
      'Lab',
      'Pharmacy',
      'Billing',
      'Wards',
      'Analytics',
    ];
    navItems.forEach((item, i) => {
      const y = 92 + i * 42;
      const active = item === spec.sidebarActive;
      if (active) {
        ctx.fillStyle = 'rgba(18,217,255,0.16)';
        drawRoundRect(ctx, 14, y - 22, sidebarW - 28, 32, 8);
        ctx.fill();
        ctx.strokeStyle = 'rgba(18,217,255,0.45)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      ctx.fillStyle = active ? '#12D9FF' : 'rgba(232,252,255,0.62)';
      ctx.font = `${active ? '600' : '400'} 14px "DM Sans", system-ui, sans-serif`;
      ctx.fillText(item, 28, y - 1);
    });
  }

  const contentX = sidebarW + (isPortrait ? 28 : 34);
  const contentW = width - contentX - (isPortrait ? 28 : 34);

  // Header text
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `700 ${isPortrait ? 26 : 26}px "Plus Jakarta Sans", system-ui, sans-serif`;
  ctx.fillText(spec.title, contentX, isPortrait ? 58 : 52);

  ctx.fillStyle = '#12D9FF';
  ctx.font = `500 ${isPortrait ? 14 : 13}px "JetBrains Mono", monospace`;
  ctx.fillText(spec.subtitle, contentX, isPortrait ? 84 : 76);

  // KPI cards row
  const kpiTop = isPortrait ? 112 : 104;
  const kpiGap = isPortrait ? 14 : 16;
  const kpiCount = spec.kpis.length;
  const kpiW = (contentW - kpiGap * (kpiCount - 1)) / kpiCount;
  const kpiH = isPortrait ? 104 : 96;

  spec.kpis.forEach(([label, value, meta], i) => {
    const x = contentX + i * (kpiW + kpiGap);
    ctx.fillStyle = 'rgba(255,255,255,0.045)';
    drawRoundRect(ctx, x, kpiTop, kpiW, kpiH, 12);
    ctx.fill();
    ctx.strokeStyle = 'rgba(18,217,255,0.18)';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = 'rgba(232,252,255,0.68)';
    ctx.font = `500 ${isPortrait ? 13 : 12}px "DM Sans", system-ui, sans-serif`;
    ctx.fillText(label, x + 16, kpiTop + 28);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = `700 ${isPortrait ? 26 : 28}px "JetBrains Mono", monospace`;
    ctx.fillText(value, x + 16, kpiTop + 62);

    ctx.fillStyle = '#12D9FF';
    ctx.font = `400 ${isPortrait ? 11 : 11}px "DM Sans", system-ui, sans-serif`;
    ctx.fillText(meta, x + 16, kpiTop + 82);
  });

  // Chart panel
  const chartTop = kpiTop + kpiH + 22;
  const chartH = isPortrait ? 250 : 186;
  ctx.fillStyle = 'rgba(255,255,255,0.035)';
  drawRoundRect(ctx, contentX, chartTop, contentW, chartH, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(18,217,255,0.15)';
  ctx.stroke();

  ctx.fillStyle = 'rgba(232,252,255,0.85)';
  ctx.font = '600 14px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(spec.chartLabel, contentX + 18, chartTop + 30);

  // Subtle horizontal chart gridlines + smooth cyan bars & line
  const plotX = contentX + 20;
  const plotY = chartTop + 50;
  const plotW = contentW - 40;
  const plotH = chartH - 72;

  ctx.strokeStyle = 'rgba(255,255,255,0.07)';
  for (let g = 0; g <= 3; g++) {
    const gy = plotY + (plotH / 3) * g;
    ctx.beginPath();
    ctx.moveTo(plotX, gy);
    ctx.lineTo(plotX + plotW, gy);
    ctx.stroke();
  }

  const barValues = [0.42, 0.58, 0.49, 0.72, 0.64, 0.84, 0.76, 0.91, 0.68, 0.82];
  const barCount = isPortrait ? 7 : barValues.length;
  const barGap = 14;
  const barW = (plotW - barGap * (barCount - 1)) / barCount;
  for (let b = 0; b < barCount; b++) {
    const val = barValues[(b + kind.length) % barValues.length];
    const bh = Math.round(plotH * val);
    const bx = plotX + b * (barW + barGap);
    const by = plotY + plotH - bh;
    const barGrad = ctx.createLinearGradient(0, by, 0, plotY + plotH);
    barGrad.addColorStop(0, '#12D9FF');
    barGrad.addColorStop(1, 'rgba(18,217,255,0.12)');
    ctx.fillStyle = barGrad;
    drawRoundRect(ctx, bx, by, barW, bh, 6);
    ctx.fill();
  }

  // Smooth telemetry spline overlay
  ctx.beginPath();
  for (let b = 0; b < barCount; b++) {
    const val = Math.min(0.95, barValues[(b + kind.length + 2) % barValues.length] + 0.05);
    const px = plotX + b * (barW + barGap) + barW / 2;
    const py = plotY + plotH - plotH * val;
    if (b === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.strokeStyle = '#E8FCFF';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Table / queue list
  const listTop = chartTop + chartH + 22;
  const listH = height - listTop - 36;
  ctx.fillStyle = 'rgba(255,255,255,0.03)';
  drawRoundRect(ctx, contentX, listTop, contentW, Math.max(100, listH), 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(18,217,255,0.14)';
  ctx.stroke();

  spec.rows.forEach(([col1, col2, col3], idx) => {
    const ry = listTop + 34 + idx * (isPortrait ? 52 : 42);
    if (ry > height - 46) return;
    if (idx > 0) {
      ctx.strokeStyle = 'rgba(255,255,255,0.06)';
      ctx.beginPath();
      ctx.moveTo(contentX + 18, ry - 20);
      ctx.lineTo(contentX + contentW - 18, ry - 20);
      ctx.stroke();
    }
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `600 ${isPortrait ? 15 : 14}px "DM Sans", system-ui, sans-serif`;
    ctx.fillText(col1, contentX + 18, ry);

    ctx.fillStyle = 'rgba(232,252,255,0.72)';
    ctx.font = `400 ${isPortrait ? 13 : 13}px "DM Sans", system-ui, sans-serif`;
    if (!isPortrait) {
      ctx.fillText(col2, contentX + contentW * 0.44, ry);
    }

    ctx.fillStyle = '#12D9FF';
    ctx.font = `500 ${isPortrait ? 13 : 12}px "JetBrains Mono", monospace`;
    ctx.textAlign = 'right';
    ctx.fillText(col3, contentX + contentW - 18, ry);
    ctx.textAlign = 'left';
  });

  // Footer disclaimer line
  ctx.fillStyle = 'rgba(232,252,255,0.42)';
  ctx.font = '400 11px "JetBrains Mono", monospace';
  ctx.fillText('TAQVION HMS · Illustrative interface preview (non-clinical sample data)', contentX, height - 14);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = anisotropy;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

export function createBrushedMetalRoughnessTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#555555';
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y++) {
    const shade = 70 + Math.floor(Math.sin(y * 0.7) * 14 + (Math.random() - 0.5) * 18);
    ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
    ctx.fillRect(0, y, 256, 1);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

export function createFloorGridTexture(anisotropy = 4): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#030C2B';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle tile border lines
  ctx.strokeStyle = 'rgba(18, 217, 255, 0.16)';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, 510, 510);

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(256, 0);
  ctx.lineTo(256, 512);
  ctx.moveTo(0, 256);
  ctx.lineTo(512, 256);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(14, 18);
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

export function createSoftGlowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, 'rgba(18,217,255,0.9)');
  grad.addColorStop(0.35, 'rgba(18,217,255,0.28)');
  grad.addColorStop(1, 'rgba(18,217,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
