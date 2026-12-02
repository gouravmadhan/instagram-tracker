import { AlertCircle, AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import { cn } from '../../lib/cn.js';

const TONES = {
  danger: { icon: AlertCircle, box: 'border-danger/30 bg-danger/8 text-danger', role: 'alert' },
  warning: { icon: AlertTriangle, box: 'border-warning/30 bg-warning/8 text-warning', role: 'status' },
  info: { icon: Info, box: 'border-info/25 bg-info/8 text-info', role: 'status' },
  success: { icon: CheckCircle2, box: 'border-success/25 bg-success/8 text-success', role: 'status' },
};

export default function Alert({ tone = 'info', title, children, className }) {
  const t = TONES[tone];
  const Icon = t.icon;
  return (
    <div role={t.role} className={cn('flex gap-3 rounded-lg border px-3.5 py-3', t.box, className)}>
      <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <div className="min-w-0 text-sm leading-relaxed">
        {title && <p className="font-medium">{title}</p>}
        {children && <div className={cn('text-fg-muted', title && 'mt-0.5')}>{children}</div>}
      </div>
    </div>
  );
}
