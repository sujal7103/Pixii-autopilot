import { Resend } from 'resend';
import type { Change } from './differ';
import type { Brief } from './claude';

let _resend: Resend | null = null;
function getResend() {
  if (!_resend) _resend = new Resend(process.env.RESEND_API_KEY!);
  return _resend;
}

export interface ChangeWithBrief {
  change: Change;
  brief: Brief;
}

function severityColor(s: string) {
  return s === 'high' ? '#ef4444' : s === 'medium' ? '#f59e0b' : '#3b82f6';
}

export async function sendChangeAlert(
  email: string,
  dashboardId: string,
  ownAsin: string,
  items: ChangeWithBrief[]
) {
  if (!process.env.RESEND_API_KEY || items.length === 0) return;

  const dashboardUrl = `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/${dashboardId}`;

  const changesHtml = items.map(({ change, brief }) => `
    <div style="margin-bottom:24px;padding:20px;background:#1a1a2e;border-radius:12px;border-left:3px solid ${severityColor(change.severity)}">
      <p style="color:${severityColor(change.severity)};font-size:12px;font-weight:600;text-transform:uppercase;margin:0 0 8px">${change.severity} · ${change.field}</p>
      <p style="color:#9ca3af;font-size:13px;margin:0 0 2px">Competitor ASIN: <strong style="color:#e5e7eb">${change.asin}</strong></p>
      <p style="color:#6b7280;font-size:12px;margin:0 0 16px">${change.oldValue} → ${change.newValue}</p>
      <div style="background:#0d0d1a;border-radius:8px;padding:16px;margin-bottom:12px">
        <p style="color:#e5e7eb;font-size:14px;margin:0;white-space:pre-line;line-height:1.6">${brief.briefText}</p>
      </div>
      <div style="background:#130f24;border-radius:8px;padding:16px;border:1px solid #3b1f6e">
        <p style="color:#a78bfa;font-size:11px;font-weight:700;letter-spacing:.05em;margin:0 0 8px">PIXII PROMPT — COPY &amp; PASTE</p>
        <p style="color:#ddd6fe;font-size:13px;margin:0;font-style:italic;line-height:1.5">${brief.pixiiPrompt}</p>
      </div>
    </div>
  `).join('');

  await getResend().emails.send({
    from: 'Pixii Autopilot <onboarding@resend.dev>',
    to: [email],
    subject: `⚡ ${items.length} competitor change${items.length > 1 ? 's' : ''} detected — ${ownAsin}`,
    html: `<!DOCTYPE html>
<html>
<body style="background:#0d0d1a;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;margin:0;padding:40px 20px">
  <div style="max-width:600px;margin:0 auto">
    <div style="margin-bottom:32px">
      <p style="font-size:22px;font-weight:700;color:#fff;margin:0 0 4px">⚡ Pixii Autopilot</p>
      <p style="color:#9ca3af;font-size:14px;margin:0">
        ${items.length} competitor change${items.length > 1 ? 's' : ''} detected for your listing <strong style="color:#e5e7eb">${ownAsin}</strong>
      </p>
    </div>
    ${changesHtml}
    <div style="text-align:center;margin-top:32px">
      <a href="${dashboardUrl}" style="display:inline-block;background:#7c3aed;color:#fff;font-weight:600;padding:13px 28px;border-radius:10px;text-decoration:none;font-size:14px">View Full Dashboard →</a>
    </div>
    <p style="color:#374151;font-size:12px;text-align:center;margin-top:28px">
      Pixii Autopilot · Nightly Amazon listing monitor<br>
      <a href="${dashboardUrl}" style="color:#6b7280">Manage alerts</a>
    </p>
  </div>
</body>
</html>`,
  });
}
