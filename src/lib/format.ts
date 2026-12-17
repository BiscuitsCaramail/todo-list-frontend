const dateTimeFormatter = new Intl.DateTimeFormat('th-TH', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

const fullDateFormatter = new Intl.DateTimeFormat('th-TH', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

export function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return `${dateTimeFormatter.format(date)} น.`;
}

export function formatFullDate(date: Date): string {
  return fullDateFormatter.format(date);
}

export function wasEdited(todo: { createdAt: string; updatedAt: string }): boolean {
  const created = new Date(todo.createdAt).getTime();
  const updated = new Date(todo.updatedAt).getTime();
  return Number.isFinite(created) && Number.isFinite(updated) && updated - created > 999;
}
