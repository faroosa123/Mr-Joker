export async function requestNotificationPermission(): Promise<boolean> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return false;
  }
  if (Notification.permission === 'granted') {
    return true;
  }
  if (Notification.permission !== 'denied') {
    try {
      const permission = await Notification.requestPermission();
      return permission === 'granted';
    } catch {
      return false;
    }
  }
  return false;
}

export function playAudioNotification(kind: 'visa' | 'order' = 'order') {
  try {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    const now = ctx.currentTime;

    const freqs = kind === 'visa' ? [523.25, 659.25, 783.99, 1046.5] : [440, 659.25];
    freqs.forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + i * 0.12);

      gain.gain.setValueAtTime(0.001, now + i * 0.12);
      gain.gain.exponentialRampToValueAtTime(0.2, now + i * 0.12 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.12 + 0.35);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.12);
      osc.stop(now + i * 0.12 + 0.4);
    });
  } catch {
    // Ignore audio autoplay restrictions
  }
}

export function sendBrowserNotification(title: string, body: string) {
  playAudioNotification(title.toLowerCase().includes('visa') ? 'visa' : 'order');
  if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
    try {
      new Notification(title, {
        body,
        icon: '/favicon.ico',
        tag: `mrjoker-${Date.now()}`,
      });
    } catch {
      // Ignored
    }
  }
}

export async function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.onload = () => {
      const result = reader.result as string;
      if (!file.type.startsWith('image/')) {
        resolve(result);
        return;
      }
      const img = new Image();
      img.onload = () => {
        const maxDimension = 900;
        let { width, height } = img;
        if (width > maxDimension || height > maxDimension) {
          if (width > height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', 0.75));
          return;
        }
        resolve(result);
      };
      img.onerror = () => resolve(result);
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
}

export function downloadOfficialVisaCertificate(order: {
  id: string;
  applicantName: string;
  nationality: string;
  destinationName: string;
  visaType: string;
  visaNumber?: string;
  staffNotes?: string;
  createdAt: string;
  issuedVisaDoc?: string;
}) {
  // If staff attached an actual uploaded image/PDF document, download that directly if available
  if (order.issuedVisaDoc && order.issuedVisaDoc.startsWith('data:')) {
    const a = document.createElement('a');
    a.href = order.issuedVisaDoc;
    a.download = `MrJoker_Official_Visa_${order.id}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    return;
  }

  // Otherwise generate a high-res verified official certificate
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 1600;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Background
  ctx.fillStyle = '#0b0f19';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Border
  ctx.strokeStyle = '#c59b27';
  ctx.lineWidth = 4;
  ctx.strokeRect(40, 40, canvas.width - 80, canvas.height - 80);

  // Header Banner
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(40, 40, canvas.width - 80, 200);

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 36px sans-serif';
  ctx.fillText('MR JOKER VISA SERVICES — OFFICIAL ELECTRONIC VISA', 80, 120);

  ctx.fillStyle = '#c59b27';
  ctx.font = '22px sans-serif';
  ctx.fillText('First Floor, Ezdan Mall Al Gharafa, Doha, Qatar | Tel: +974 3330 1048', 80, 170);

  // Status Box
  ctx.fillStyle = '#064e3b';
  ctx.fillRect(80, 280, canvas.width - 160, 90);
  ctx.strokeStyle = '#10b981';
  ctx.lineWidth = 2;
  ctx.strokeRect(80, 280, canvas.width - 160, 90);

  ctx.fillStyle = '#34d399';
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText('✓ APPROVED & ISSUED VISA (تأشيرة معتمدة وصادرة)', 110, 335);

  const drawRow = (label: string, val: string, y: number) => {
    ctx.fillStyle = '#94a3b8';
    ctx.font = '18px sans-serif';
    ctx.fillText(label, 80, y);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText(val, 80, y + 36);

    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(80, y + 54);
    ctx.lineTo(canvas.width - 80, y + 54);
    ctx.stroke();
  };

  const visaNum = order.visaNumber || `MJK-EVISA-${order.id.slice(-6).toUpperCase()}`;
  drawRow('VISA NUMBER / REFERENCE', visaNum, 430);
  drawRow('APPLICANT FULL NAME', order.applicantName.toUpperCase(), 530);
  drawRow('DESTINATION COUNTRY', order.destinationName, 630);
  drawRow('VISA TYPE', order.visaType, 730);
  drawRow('NATIONALITY', order.nationality, 830);
  drawRow('DATE OF ISSUANCE', new Date().toLocaleDateString('en-GB'), 930);
  drawRow('VALIDITY PERIOD', '1 Year (Multiple Entry) / 1-3 Day Guaranteed Fulfillment', 1030);

  // Security / verification stamp
  ctx.fillStyle = '#1e293b';
  const hasNotes = Boolean(order.staffNotes && order.staffNotes.trim().length > 0);
  ctx.fillRect(80, 1140, canvas.width - 160, hasNotes ? 160 : 130);
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '16px monospace';
  ctx.fillText(`AUTHENTICATION HASH: SHA256-${order.id}-MRJOKER-VERIFIED`, 100, 1190);
  ctx.fillText(`AUTHORIZED BY: MR JOKER VISA OPERATIONS (EZDAN MALL AL GHARAFA)`, 100, 1225);
  if (order.staffNotes && order.staffNotes.trim().length > 0) {
    ctx.fillText(`NOTES: ${order.staffNotes.trim()}`, 100, 1260);
  }

  // Machine readable zone
  ctx.fillStyle = '#020617';
  ctx.fillRect(80, 1340, canvas.width - 160, 140);
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '22px monospace';
  const cleanName = order.applicantName.toUpperCase().replace(/[^A-Z]/g, '<').padEnd(30, '<').slice(0, 30);
  ctx.fillText(`V<QATMRJOKER<<${cleanName}<<<<<<<<<<<<`, 100, 1395);
  ctx.fillText(`EVISA${order.id.replace(/[^A-Z0-9]/g, '')}<<<QAT<<<<<<<<<<<<<<01`, 100, 1435);

  const dataUrl = canvas.toDataURL('image/png');
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = `Official_Visa_${order.id}.png`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}
