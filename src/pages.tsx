import { useState } from 'react'
import {
  ArrowRight,
  CalendarDays,
  Check,
  ChevronRight,
  Clock3,
  Copy,
  FileText,
  Pin,
  PinOff,
  Printer,
  Video,
} from 'lucide-react'
import { clients, getClient } from './data'
import {
  type Area,
  type Client,
  type View,
  compareDue,
  dateLabel,
  statusLabel,
  timeLabel,
} from './model'
import {
  Alert,
  AreaIcon,
  Avatar,
  Button,
  Card,
  IconButton,
  Input,
  Logo,
  TableRow,
  Empty,
} from './ui'
import { useWorkspace } from './workspace'
import { WorkList } from './worklist'

function Message({ client, full = false }: { client: Client; full?: boolean }) {
  return (
    <div className={'message' + (full ? ' full' : '')}>
      <div className="flex">
        <Avatar name={client.person} size={full ? 36 : 24} />
        <span>
          <strong>{client.person}</strong>
          {full && <span className="meta">{client.role}</span>}
        </span>
        <span className="message-time">{client.received}</span>
      </div>
      <blockquote>“{client.message}”</blockquote>
    </div>
  )
}

export function Schedule({ all = false }: { all?: boolean }) {
  const { open, events } = useWorkspace()
  return (
    <div className="schedule">
      {events.slice(all ? 0 : 1).map((e) => (
        <button
          key={e.id}
          className="schedule-event"
          onClick={() => open({ kind: 'meeting', event: e })}
        >
          <span>{timeLabel(e.start)}</span>
          <i data-area={e.area} />
          <strong>{e.title}</strong>
          {all && <ChevronRight size={15} />}
        </button>
      ))}
    </div>
  )
}

function Upcoming() {
  const { events, open, go } = useWorkspace()
  const next = events[0]
  const client = getClient(next.client!)
  return (
    <div className="rail stack">
      <Card className="up-next">
        <div className="between">
          <h2>Up next</h2>
          <span className="soon">
            <span className="dot" />
            In 10 min
          </span>
        </div>
        <button
          className="meeting-link flex"
          onClick={() => open({ kind: 'meeting', event: next })}
        >
          <Logo id={client.id} size={42} />
          <span>
            <strong>{client.name} weekly sync</strong>
            <span className="meta">
              <Video size={15} />
              {timeLabel(next.start)} – {timeLabel(next.end)}
            </span>
          </span>
        </button>
        <Message client={client} />
        <Button variant="primary" onClick={() => go('clients/' + client.id)}>
          Prepare for call <ArrowRight size={16} />
        </Button>
      </Card>
      <Card className="later">
        <div className="between">
          <h2>Later today</h2>
          <IconButton label="Full schedule" onClick={() => open({ kind: 'schedule' })}>
            <CalendarDays size={18} />
          </IconButton>
        </div>
        <Schedule />
      </Card>
    </div>
  )
}

export function Home() {
  const {
    items,
    workspace: { today },
  } = useWorkspace()
  return (
    <>
      <div className="welcome">
        <div className="frame">
          <div className="flex day">
            <CalendarDays size={16} />
            {dateLabel(today, true)}
          </div>
          <h1>Good morning, Alex</h1>
        </div>
      </div>
      <div className="frame columns home-grid">
        <WorkList items={items.filter((i) => i.date <= today)} title="Needs attention" home />
        <Upcoming />
      </div>
    </>
  )
}

function Directory() {
  const { items, go } = useWorkspace()
  const [query, setQuery] = useState('')
  const found = clients.filter((c) =>
    (c.name + ' ' + c.person).toLowerCase().includes(query.trim().toLowerCase()),
  )
  return (
    <Card className="directory">
      <div className="between list-head">
        <h2>Client directory</h2>
        <Input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          label="Find a client"
          placeholder="Search clients…"
        />
      </div>
      {found.map((c) => {
        const count = items.filter((i) => i.client === c.id && !i.done).length
        return (
          <TableRow
            key={c.id}
            icon={<Logo id={c.id} size={38} />}
            title={c.name}
            meta={c.person}
            status={
              <span className="meta">
                {count} open {count === 1 ? 'item' : 'items'}
              </span>
            }
            due={<ChevronRight size={17} />}
            onClick={() => go('clients/' + c.id)}
          />
        )
      })}
      {!found.length && <Empty title="No clients found">Search by company or contact name.</Empty>}
    </Card>
  )
}

const sectionNames = {
  Projects: 'Project updates',
  Finance: 'Account balances',
  Hiring: 'Staffing plans',
  Sales: 'Opportunities',
}
function ClientUpdates({ area }: { area: Exclude<Area, 'Clients'> }) {
  const { go } = useWorkspace()
  return (
    <Card className="updates">
      <h2>{sectionNames[area]}</h2>
      {clients.map((c) => (
        <button key={c.id} onClick={() => go('clients/' + c.id)}>
          <span className="flex">
            <Logo id={c.id} size={22} />
            <strong>{c.name}</strong>
            <ChevronRight size={15} />
          </span>
          <span className="meta">{c.context[area]}</span>
        </button>
      ))}
    </Card>
  )
}

export function AreaPage({ area }: { area: Area }) {
  const { items } = useWorkspace()
  const subset = items.filter((i) => i.area === area)
  return (
    <div className="frame page stack">
      <div className="page-title flex">
        <AreaIcon area={area} tile />
        <h1>{area}</h1>
      </div>
      {area === 'Clients' ? (
        <>
          <Directory />
          <WorkList items={subset} title="Client follow-ups" area={area} />
        </>
      ) : (
        <div className="columns">
          <WorkList items={subset} title="Work items" area={area} />
          <ClientUpdates area={area} />
        </div>
      )}
    </div>
  )
}

export function ClientPage({ client }: { client: Client }) {
  const {
    workspace: { pins, notes, view },
    items,
    areas,
    togglePin,
    events,
    notify,
    patch,
    open,
  } = useWorkspace()
  const [manualCopy, setManualCopy] = useState('')
  const { name, id } = client
  const pinned = pins.includes(id)
  const meeting = events.find((e) => e.client === id)
  const related = items.filter((i) => i.client === id)
  const active = related.filter((i) => !i.done).sort(compareDue)
  const key = view + '/' + id
  const note = notes[key] || ''
  async function copyBrief() {
    const brief = [
      name + ' · Call brief',
      client.person + ' — “' + client.message + '”',
      '',
      ...areas.map((area) => area + ' — ' + client.context[area]),
      '',
      'Next steps',
      ...active.map(
        (i) =>
          statusLabel(i) +
          ' · ' +
          i.title +
          ' (' +
          dateLabel(i.date) +
          ', ' +
          timeLabel(i.time) +
          ')',
      ),
      note && '\nNotes\n' + note,
    ].join('\n')
    try {
      await navigator.clipboard.writeText(brief)
      notify('Brief copied')
    } catch {
      setManualCopy(brief)
    }
  }
  return (
    <div className="frame page stack client-page">
      <div className="between client-title">
        <div className="flex">
          <Logo id={id} size={46} />
          <h1>{name}</h1>
          <IconButton label={pinned ? 'Unpin client' : 'Pin client'} onClick={() => togglePin(id)}>
            {pinned ? <PinOff size={17} /> : <Pin size={17} />}
          </IconButton>
        </div>
        <div className="flex brief-tools">
          <IconButton label="Print brief" onClick={() => window.print()}>
            <Printer size={17} />
          </IconButton>
          <Button onClick={copyBrief}>
            <Copy size={15} />
            Copy brief
          </Button>
        </div>
      </div>
      <Card className="brief-intro">
        <div className="last-message">
          <h2>Latest from {name}</h2>
          <Message client={client} full />
        </div>
        <div className="agenda">
          {meeting ? (
            <>
              <div className="flex">
                <Video size={17} />
                <h3>{meeting.title}</h3>
                {meeting.id === 'sync' && (
                  <span className="soon">
                    <span className="dot" />
                    In 10 min
                  </span>
                )}
              </div>
              <div className="meta">
                <Clock3 size={15} />
                {timeLabel(meeting.start)} – {timeLabel(meeting.end)}
              </div>
              <p>{meeting.agenda}</p>
            </>
          ) : (
            <>
              <h3>Before the call</h3>
              <p>Check the latest message and confirm who owns each next step.</p>
            </>
          )}
        </div>
      </Card>
      {manualCopy && (
        <div className="stack manual-copy">
          <label className="field">
            Select and copy your brief
            <textarea readOnly value={manualCopy} onFocus={(e) => e.target.select()} />
          </label>
          <Button onClick={() => setManualCopy('')}>Close preview</Button>
        </div>
      )}
      <div className="columns">
        <WorkList client={id} title="Next steps" items={related} />
        <div className="stack rail">
          <Card className="notes stack">
            <h2 className="flex">
              <FileText size={18} />
              Call notes
            </h2>
            <label className="field">
              <textarea
                aria-label="Call notes"
                rows={4}
                placeholder="Capture decisions and follow-ups…"
                value={note}
                onChange={(e) => patch({ notes: { ...notes, [key]: e.target.value } })}
              />
            </label>
            <div className="between">
              <small className="muted">
                {note ? 'Saved in this browser' : 'Autosaves locally'}
              </small>
              <Button compact onClick={() => open({ kind: 'edit', client: id })}>
                Add follow-up
              </Button>
            </div>
          </Card>
        </div>
      </div>
      <section className="print-only">
        <h2>Open next steps</h2>
        {active.map((i) => (
          <div key={i.id}>
            <strong>{i.title}</strong> · {i.area} · {statusLabel(i)} · {dateLabel(i.date)},{' '}
            {timeLabel(i.time)}
          </div>
        ))}
        {!active.length && <p>No open work</p>}
        {note && (
          <>
            <h2>Call notes</h2>
            <p>{note}</p>
          </>
        )}
      </section>
      <Card className="context">
        <h2>Client overview</h2>
        {areas.map((a) => (
          <div key={a} className="context-line">
            <strong className="flex">
              <AreaIcon area={a} tile />
              {a}
            </strong>
            <p>{client.context[a]}</p>
          </div>
        ))}
      </Card>
    </div>
  )
}

export function Views() {
  const { workspace, switchView } = useWorkspace()
  return (
    <div className="stack views">
      {(['Admin', 'Editor'] as View[]).map((view) => (
        <button
          key={view}
          aria-pressed={view === workspace.view}
          className="between"
          onClick={() => switchView(view)}
        >
          <span>
            <strong>{view} view</strong>
            <span className="meta">
              {view === 'Admin' ? 'All five workspaces' : 'Projects and Clients only'}
            </span>
          </span>
          {view === workspace.view && <Check size={18} />}
        </button>
      ))}
    </div>
  )
}
export function Settings() {
  const { workspace, open } = useWorkspace()
  return (
    <div className="frame page stack settings">
      <h1>Settings</h1>
      <Card className="stack">
        <h2>Workspace view</h2>
        <Views />
        <p className="muted">
          Your view changes navigation, search, work items, meetings and client briefs. Call notes
          are separate for each view.
        </p>
      </Card>
      <Card className="stack">
        <h2>Shortcuts</h2>
        <div className="between">
          Search workspace
          <span className="flex">
            <kbd>⌘ K</kbd>
            <kbd>Ctrl K</kbd>
            <kbd>/</kbd>
          </span>
        </div>
        <div className="between">
          New item<kbd>N</kbd>
        </div>
        <div className="between">
          Close a dialog<kbd>Esc</kbd>
        </div>
      </Card>
      <Card className="stack">
        <h2>Sample workspace</h2>
        <Alert>
          It’s {dateLabel(workspace.today, true)} at 9:50 AM in this demo. The sample clock stays
          fixed so you can revisit the same morning.
        </Alert>
        <p className="muted">
          Changes are stored in this browser. Resetting restores the examples and sets the sample
          date to today.
        </p>
        <div>
          <Button variant="danger" onClick={() => open({ kind: 'reset' })}>
            Reset sample data
          </Button>
        </div>
      </Card>
    </div>
  )
}
