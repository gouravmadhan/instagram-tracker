import { Card, CardHeader } from './ui/Card.jsx';
import Badge from './ui/Badge.jsx';

const BADGE_TONE = { brand: 'brand', success: 'success', danger: 'danger', warning: 'warning', info: 'info', muted: 'neutral' };

export default function Panel({ icon, tone = 'brand', title, hint, count, children }) {
  return (
    <Card className="flex flex-col p-4 sm:p-5">
      <CardHeader
        icon={icon}
        tone={tone}
        title={title}
        description={hint}
        right={typeof count === 'number' ? <Badge tone={BADGE_TONE[tone]}>{count}</Badge> : null}
        className="mb-3"
      />
      {children}
    </Card>
  );
}
