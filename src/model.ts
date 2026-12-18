export const areas = ['Projects', 'Clients', 'Finance', 'Hiring', 'Sales'] as const
export type Area = (typeof areas)[number]
export type View = 'Admin' | 'Editor'
export type Owner = 'us' | 'client'
export type Filter = Owner | 'all' | 'done'
export type Client = {
  id: string
  name: string
  person: string
  role: string
  message: string
  received: string
  context: Record<Area, string>
}
export type WorkItem = {
  id: string
  title: string
  area: Area
  client: string
  owner: Owner
  date: string
  time: string
  done: boolean
  description: string
}
export type Meeting = {
  id: string
  title: string
  start: string
  end: string
  area: Area
  client?: string
  agenda: string
}
export type Workspace = {
  items: WorkItem[]
  view: View
  notes: Record<string, string>
  pins: string[]
  read: string[]
  today: string
}

export function dateKey(day: Date) {
  return [
    day.getFullYear(),
    String(day.getMonth() + 1).padStart(2, '0'),
    String(day.getDate()).padStart(2, '0'),
  ].join('-')
}

export function dateLabel(day: string, long = false) {
  return new Date(day + 'T12:00').toLocaleDateString(
    'en-US',
    long ? { weekday: 'long', month: 'long', day: 'numeric' } : { month: 'short', day: 'numeric' },
  )
}

export function timeLabel(time: string) {
  const [h, m] = time.split(':')
  return String(+h % 12 || 12) + ':' + m + ' ' + (+h >= 12 ? 'PM' : 'AM')
}

export function compareDue(a: WorkItem, b: WorkItem) {
  return (a.date + a.time).localeCompare(b.date + b.time)
}

export function visibleAreas(view: View): readonly Area[] {
  return view === 'Admin' ? areas : ['Projects', 'Clients']
}

export function matches(item: WorkItem, filter: Filter) {
  if (filter === 'done') return item.done
  return !item.done && (filter === 'all' || item.owner === filter)
}

export const owners = { us: 'Waiting on us', client: 'Waiting on client' }
export const statusLabel = (item: WorkItem) => (item.done ? 'Completed' : owners[item.owner])
