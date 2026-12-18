import { useRef, useState, type FormEvent } from 'react'
import {
  ArrowRight,
  ArrowRightLeft,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock3,
  Pencil,
  RotateCcw,
  Search,
} from 'lucide-react'
import { clients, getClient, notices } from './data'
import { type WorkItem, type Area, dateLabel, timeLabel } from './model'
import { Views, Schedule } from './pages'
import { AreaIcon, Button, Empty, Input, Logo, Modal, Select, Status } from './ui'
import { useWorkspace, type Overlay } from './workspace'

function SearchPanel() {
  const [q, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const results = useRef<HTMLDivElement>(null)
  const { items, areas, open, go } = useWorkspace()
  const term = q.toLowerCase().trim()
  const options = [
    ...clients.map((c) => ({
      title: c.name,
      detail: c.person,
      icon: <Logo id={c.id} size={32} />,
      action: () => go('clients/' + c.id),
    })),
    ...areas.map((a) => ({
      title: a,
      detail: 'Workspace',
      icon: <AreaIcon area={a} tile />,
      action: () => go(a.toLowerCase()),
    })),
    ...items.map((i) => ({
      title: i.title,
      detail: getClient(i.client).name + ' · ' + i.area + (i.done ? ' · Completed' : ''),
      icon: <AreaIcon area={i.area} tile />,
      action: () => open({ kind: 'item', item: i }),
    })),
  ].filter((o) => (o.title + ' ' + o.detail).toLowerCase().includes(term))
  function select(index: number) {
    setActive(index)
    results.current?.children[index]?.scrollIntoView({ block: 'nearest' })
  }
  return (
    <div className="stack">
      <div className="search-wrap">
        <Search size={18} />
        <input
          data-initial-focus
          className="search-input"
          aria-label="Search"
          placeholder="Search work, clients and workspaces…"
          value={q}
          onChange={(e) => {
            setQuery(e.target.value)
            setActive(0)
            results.current?.scrollTo(0, 0)
          }}
          onKeyDown={(e) => {
            if (!options.length) return
            if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
              e.preventDefault()
              select((active + (e.key === 'ArrowDown' ? 1 : -1) + options.length) % options.length)
            }
            if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
              // Opening a new dialog moves focus to its close button during this key event.
              e.preventDefault()
              options[active].action()
            }
          }}
        />
      </div>
      <div className="results" ref={results}>
        {options.map((o, index) => (
          <button
            className={'option flex' + (index === active ? ' highlighted' : '')}
            key={index}
            onClick={o.action}
            onFocus={() => setActive(index)}
          >
            {o.icon}
            <span>
              <strong>{o.title}</strong>
              <span className="meta">{o.detail}</span>
            </span>
            <ChevronRight size={16} />
          </button>
        ))}
        {!options.length && (
          <Empty title="No results">Try a client name, a workspace or an item title.</Empty>
        )}
      </div>
    </div>
  )
}

function ItemForm({ overlay }: { overlay: Extract<Overlay, { kind: 'edit' }> }) {
  const {
    workspace: { today },
    areas,
    saveItem,
    open,
  } = useWorkspace()
  const item = overlay.item
  const [name, setName] = useState(item?.title || '')
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!name.trim()) return
    const form = new FormData(e.currentTarget)
    const value = (key: string) => String(form.get(key)).trim()
    saveItem({
      id: item?.id ?? crypto.randomUUID(),
      title: name.trim(),
      client: value('client'),
      area: value('area') as Area,
      date: value('date'),
      time: value('time'),
      owner: value('owner') as WorkItem['owner'],
      description: value('description'),
      done: item?.done ?? false,
    })
  }
  return (
    <form className="stack" onSubmit={submit}>
      <Input
        data-initial-focus
        required
        label="Title"
        value={name}
        maxLength={100}
        placeholder="What needs to happen?"
        onChange={(e) => setName(e.target.value)}
      />
      <div className="form-grid">
        <Select name="area" label="Workspace" defaultValue={item?.area || overlay.area || areas[0]}>
          {areas.map((a) => (
            <option key={a}>{a}</option>
          ))}
        </Select>
        <Select
          name="client"
          label="Client"
          defaultValue={item?.client || overlay.client || clients[0].id}
        >
          {clients.map((c) => (
            <option value={c.id} key={c.id}>
              {c.name}
            </option>
          ))}
        </Select>
      </div>
      <Select label="Who needs to act?" name="owner" defaultValue={item?.owner || 'us'}>
        <option value="us">Waiting on us</option>
        <option value="client">Waiting on client</option>
      </Select>
      <div className="form-grid">
        <Input
          label="Due date"
          type="date"
          name="date"
          required
          defaultValue={item?.date ?? today}
          min="2000-01-01"
          max="9999-12-31"
        />
        <Input
          label="Due time"
          type="time"
          name="time"
          required
          defaultValue={item?.time ?? '17:00'}
        />
      </div>
      <label className="field">
        Details (optional)
        <textarea
          name="description"
          rows={3}
          placeholder="Add context, links or next steps…"
          maxLength={2500}
          defaultValue={item?.description}
        />
      </label>
      <div className="actions">
        <Button onClick={() => open(null)}>Cancel</Button>
        <Button variant="primary" disabled={!name.trim()} type="submit">
          {item ? 'Save changes' : 'Create item'}
        </Button>
      </div>
    </form>
  )
}
function ItemPanel({ item, quick }: { item: WorkItem; quick: boolean }) {
  const {
    open,
    go,
    saveItem,
    workspace: { today },
  } = useWorkspace()
  const client = getClient(item.client)
  return (
    <div className="stack details">
      <div className="between">
        <span className="flex">
          <AreaIcon area={item.area} tile />
          {item.area}
        </span>
        <Status item={item} />
      </div>
      <h2>{item.title}</h2>
      {!quick && (
        <>
          <div className="meta">
            <Clock3 size={16} />
            Due {dateLabel(item.date, true)} at {timeLabel(item.time)}
            {item.date < today && !item.done ? ' · Overdue' : ''}
          </div>
          {item.description && <p>{item.description}</p>}
          <button className="option flex" onClick={() => go('clients/' + item.client)}>
            <Logo id={client.id} size={30} />
            <strong>{client.name}</strong>
            <span>
              Client brief <ArrowRight size={15} />
            </span>
          </button>
        </>
      )}
      <div className="quick-actions">
        {quick && (
          <Button variant="ghost" onClick={() => open({ kind: 'item', item })}>
            <ArrowRight size={17} />
            View details
          </Button>
        )}
        <Button variant="ghost" onClick={() => open({ kind: 'edit', item })}>
          <Pencil size={16} />
          Edit item
        </Button>
        {!item.done && (
          <Button
            variant="ghost"
            onClick={() => saveItem({ ...item, owner: item.owner === 'us' ? 'client' : 'us' })}
          >
            <ArrowRightLeft size={17} />
            Switch to waiting on {item.owner === 'us' ? 'client' : 'us'}
          </Button>
        )}
        <Button variant="primary" onClick={() => saveItem({ ...item, done: !item.done })}>
          {item.done ? (
            <>
              <RotateCcw size={17} />
              Reopen item
            </>
          ) : (
            <>
              <CheckCircle2 size={17} />
              Mark complete
            </>
          )}
        </Button>
      </div>
    </div>
  )
}

export function Overlays({ overlay: o }: { overlay: Overlay }) {
  const {
    open,
    areas,
    workspace: { read, pins },
    patch,
    go,
    togglePin,
    reset,
  } = useWorkspace()
  const close = () => open(null)
  const updates = notices.filter((n) => areas.includes(n.area))
  switch (o.kind) {
    case 'view':
      return (
        <Modal title="Switch view" onClose={close}>
          <Views />
        </Modal>
      )
    case 'search':
      return (
        <Modal title="Search workspace" onClose={close}>
          <SearchPanel />
        </Modal>
      )
    case 'schedule':
      return (
        <Modal title="Today’s schedule" onClose={close}>
          <Schedule all />
        </Modal>
      )
    case 'item':
    case 'quick':
      return (
        <Modal title={o.kind === 'item' ? 'Item details' : 'Item actions'} onClose={close}>
          <ItemPanel item={o.item} quick={o.kind === 'quick'} />
        </Modal>
      )
    case 'edit':
      return (
        <Modal title={o.item ? 'Edit item' : 'New item'} onClose={close}>
          <ItemForm overlay={o} />
        </Modal>
      )
    case 'meeting':
      return (
        <Modal title={o.event.title} onClose={close}>
          <div className="stack">
            <div className="meta">
              <Clock3 size={16} />
              {timeLabel(o.event.start)} – {timeLabel(o.event.end)}
            </div>
            <p>{o.event.agenda}</p>
            {o.event.client ? (
              <Button variant="primary" onClick={() => go('clients/' + o.event.client)}>
                Open {getClient(o.event.client).name} brief <ArrowRight size={16} />
              </Button>
            ) : (
              <Button variant="primary" onClick={() => go(o.event.area.toLowerCase())}>
                View {o.event.area} <ArrowRight size={16} />
              </Button>
            )}
          </div>
        </Modal>
      )
    case 'pins':
      return (
        <Modal title="Pinned clients" onClose={close}>
          {clients.map((c) => (
            <button
              className="option flex"
              aria-pressed={pins.includes(c.id)}
              key={c.id}
              onClick={() => togglePin(c.id)}
            >
              <Logo id={c.id} size={26} />
              {c.name}
              {pins.includes(c.id) && <Check size={18} />}
            </button>
          ))}
        </Modal>
      )
    case 'notifications':
      return (
        <Modal title="Notifications" onClose={close}>
          {updates.map((n) => (
            <button
              key={n.id}
              className="option flex"
              onClick={() => {
                patch({ read: [...new Set([...read, n.id])] })
                go('clients/' + n.client)
              }}
            >
              <AreaIcon area={n.area} tile />
              <span>
                {n.label}
                <span className="meta">{n.time}</span>
              </span>
              {!read.includes(n.id) && <span className="dot" />}
            </button>
          ))}
          <div className="actions">
            <Button
              compact
              disabled={updates.every((n) => read.includes(n.id))}
              onClick={() => patch({ read: [...new Set([...read, ...updates.map((n) => n.id)])] })}
            >
              Mark all as read
            </Button>
          </div>
        </Modal>
      )
    case 'reset':
      return (
        <Modal title="Reset sample data?" onClose={close}>
          <div className="stack">
            <p>
              This removes your changes, new items and call notes from both views on this browser.
              You can’t undo this action.
            </p>
            <div className="actions">
              <Button onClick={close}>Cancel</Button>
              <Button variant="danger" onClick={reset}>
                Reset workspace
              </Button>
            </div>
          </div>
        </Modal>
      )
    default:
      return null
  }
}
