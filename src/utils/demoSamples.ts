export interface DemoImageSample {
  id: string;
  label: string;
  institutionContext: 'METRO_RAIL' | 'HOSPITAL' | 'GOVERNMENT_OFFICE' | 'OTHER_PUBLIC_SPACE';
  question: string;
  titleLine: string;
  lines: string[];
  accentColor: string;
}

export const DEMO_SCAN_SAMPLES: DemoImageSample[] = [
  {
    id: 'metro-sign',
    label: 'Metro Signage (Demo)',
    institutionContext: 'METRO_RAIL',
    question: 'How should I reach Platform 1 and Exit B?',
    titleLine: 'PUNE METRO · DEMO SIGNAGE',
    lines: [
      'PLATFORM 1: TOWARD SWARGATE ->',
      'LIFT ACCESS: LEFT CORRIDOR',
      'STAIRS: RIGHT SIDE',
      'EXIT B: SHIVAJI NAGAR ROAD',
    ],
    accentColor: '#123E35',
  },
  {
    id: 'hospital-notice',
    label: 'Hospital Notice (Demo)',
    institutionContext: 'HOSPITAL',
    question: 'Where do I register for OPD without using stairs?',
    titleLine: 'OPD REGISTRATION · DEMO NOTICE',
    lines: [
      'REGISTRATION COUNTER 3: FIRST FLOOR',
      'STEP-FREE LIFT & RAMP: WING A',
      'TIMINGS: 9:00 AM - 1:00 PM',
      'CARRY PREVIOUS PRESCRIPTION IF ANY',
    ],
    accentColor: '#1A5246',
  },
  {
    id: 'govt-notice',
    label: 'Govt Office Notice (Demo)',
    institutionContext: 'GOVERNMENT_OFFICE',
    question: 'What documents and steps are required at Window 4?',
    titleLine: 'CITIZEN SERVICE DESK · DEMO NOTICE',
    lines: [
      'WINDOW 4: CERTIFICATE VERIFICATION',
      'COLLECT QUEUE TOKEN AT ENTRANCE',
      'BRING ORIGINAL ID + 1 PHOTOCOPY',
      'SENIOR CITIZEN PRIORITY LINE: DESK 1',
    ],
    accentColor: '#1D4E4E',
  },
];

export const DEMO_REPORT_SAMPLE: DemoImageSample = {
  id: 'report-lift',
  label: 'Blocked / Out-of-Service Lift (Demo)',
  institutionContext: 'METRO_RAIL',
  question: '',
  titleLine: 'GATE B ACCESSIBILITY · DEMO NOTICE',
  lines: [
    'ELEVATOR TEMPORARILY OUT OF SERVICE',
    'BARRICADE PLACED IN FRONT OF DOOR',
    'RAMP ACCESS AT GATE A (120m AWAY)',
    'CONTACT STATION CONTROLLER FOR HELP',
  ],
  accentColor: '#7C2D12',
};

export async function renderDemoSampleToFile(sample: DemoImageSample): Promise<File> {
  const canvas = document.createElement('canvas');
  canvas.width = 960;
  canvas.height = 540;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas unavailable to render demo sample.');
  }

  // Board background
  ctx.fillStyle = '#F7F7F2';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Outer sign frame
  ctx.fillStyle = sample.accentColor;
  ctx.fillRect(36, 36, 888, 468);

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(52, 52, 856, 436);

  // Top header banner
  ctx.fillStyle = sample.accentColor;
  ctx.fillRect(52, 52, 856, 88);

  ctx.fillStyle = '#C9F36B';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText(sample.titleLine, 84, 108);

  // Body lines
  ctx.fillStyle = '#172522';
  ctx.font = 'bold 28px sans-serif';
  sample.lines.forEach((line, idx) => {
    const y = 205 + idx * 66;
    ctx.fillText(line, 84, y);
  });

  // Footer watermark clarifying illustrative sample
  ctx.fillStyle = '#52645E';
  ctx.font = '18px sans-serif';
  ctx.fillText('ILLUSTRATIVE DEMONSTRATION SIGN ONLY — NOT LIVE INSTITUTION DATA', 84, 462);

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('Failed to export demo sample image.'))),
      'image/png',
    );
  });

  return new File([blob], `${sample.id}.png`, { type: 'image/png' });
}

export async function fetchDemoAnnouncementAudio(): Promise<File> {
  const response = await fetch('/samples/demo-metro-announcement.wav');
  if (!response.ok) {
    throw new Error('Demonstration audio sample could not be loaded.');
  }
  const blob = await response.blob();
  return new File([blob], 'demo-metro-announcement.wav', { type: 'audio/wav' });
}
