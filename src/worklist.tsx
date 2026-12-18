import { useState, type FormEvent } from 'react'
import { Ellipsis, ListFilter, CheckCheck, X } from 'lucide-react'
import {
  type Area,
  type WorkItem,
  type Filter,
  compareDue,
  matches,
  dateLabel,
  timeLabel,
} from './model'
import { clients, getClient } from './data'
import {
  AreaIcon,
  Button,
  Card,
  Empty,
  IconButton,
  Modal,
  Select,
  Status,
  TableRow,
  Tabs,
  type Tab,
} from './ui'
import { useWorkspace } from './workspace'

export function WorkRow({ item }: { item: WorkItem }) {
  const {
    workspace: { today },
    open,
  } = useWorkspace()
  return (
    <TableRow
      icon={<AreaIcon area={item.area} tile />}
      title={item.title}
      meta={
        <>
          {item.area}
          <i />
          {getClient(item.client).name}
        </>
      }
      status={<Status item={item} />}
      due={
        item.date === today ? (
          timeLabel(item.time)
        ) : (
          <span className={item.date < today && !item.done ? 'overdue' : ''}>
            {dateLabel(item.date)}
          </span>
        )
      }
      onClick={() => open({ kind: 'item', item })}
      actions={
        <IconButton
          label={'Actions for ' + item.title}
          onClick={() => open({ kind: 'quick', item })}
        >
          <Ellipsis size={17} />
        </IconButton>
      }
    />
  )
}

const initial = { client: '', area: '', sort: 'due', time: 'any' }
export function WorkList({
  items,
  title,
  area,
  client,
  home = false,
}: {
  items: WorkItem[]
  title: string
  area?: Area
  client?: string
  home?: boolean
}) {
  const {
    areas,
    workspace: { today },
  } = useWorkspace()
  const [filter, setFilter] = useState<Filter>('all')
  const [showFilter, setShowFilter] = useState(false)
  const [options, setOptions] = useState(initial)
  const active = Object.keys(initial).some(
    (k) => options[k as keyof typeof options] !== initial[k as keyof typeof initial],
  )
  const filtered = items.filter(
    (i) =>
      (!options.client || i.client === options.client) &&
      (!options.area || i.area === options.area) &&
      (options.time === 'any' || (options.time === 'today' ? i.date <= today : i.date > today)),
  )
  const tabs: Tab<Filter>[] = [
    { id: 'all', label: 'All' },
    { id: 'us', label: 'Waiting on us' },
    { id: 'client', label: 'Waiting on client' },
  ]
  const rows = filtered
    .filter((i) => matches(i, filter))
    .sort((a, b) =>
      options.sort === 'client'
        ? getClient(a.client).name.localeCompare(getClient(b.client).name)
        : options.sort === 'area'
          ? a.area.localeCompare(b.area)
          : compareDue(a, b),
    )
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fields = new FormData(e.currentTarget)
    setOptions({ ...initial, ...Object.fromEntries(fields) })
    setShowFilter(false)
  }
  return (
    <Card className="work-list">
      <div className="between list-head">
        <h2>{filter === 'done' ? 'Completed' : title}</h2>
        <div className="flex">
          {filter === 'done' ? (
            <Button compact variant="ghost" onClick={() => setFilter('all')}>
              <X size={15} />
              Back to open
            </Button>
          ) : (
            <IconButton label="Show completed items" onClick={() => setFilter('done')}>
              <CheckCheck size={18} />
            </IconButton>
          )}
          <Button compact className={active ? 'filtered' : ''} onClick={() => setShowFilter(true)}>
            <ListFilter size={16} />
            Filter{active && <span className="dot" />}
          </Button>
        </div>
      </div>
      {filter !== 'done' && (
        <Tabs
          label="Filter by ownership"
          value={filter}
          onChange={setFilter}
          tabs={tabs.map((t) => ({ ...t, count: filtered.filter((i) => matches(i, t.id)).length }))}
        />
      )}
      {active && (
        <div className="applied between">
          <span>
            {[
              options.area,
              options.client && getClient(options.client).name,
              options.time !== 'any' && (options.time === 'today' ? 'Due by today' : 'Upcoming'),
              options.sort !== 'due' && 'By ' + options.sort,
            ]
              .filter(Boolean)
              .join(' · ')}
          </span>
          <button onClick={() => setOptions(initial)}>Clear filters</button>
        </div>
      )}
      {rows.map((i) => (
        <WorkRow item={i} key={i.id} />
      ))}
      {!rows.length && (
        <Empty
          title={
            active ? 'No matching items' : filter === 'done' ? 'No completed items' : 'All clear'
          }
        >
          {active ? (
            <Button compact onClick={() => setOptions(initial)}>
              Clear filters
            </Button>
          ) : filter === 'done' ? (
            'Completed items will appear here.'
          ) : (
            'Nothing needs attention in this view.'
          )}
        </Empty>
      )}
      {showFilter && (
        <Modal title="Filter and sort" onClose={() => setShowFilter(false)}>
          <form className="stack" onSubmit={submit}>
            {!area && (
              <Select label="Workspace" name="area" defaultValue={options.area}>
                <option value="">All workspaces</option>
                {areas.map((a) => (
                  <option key={a}>{a}</option>
                ))}
              </Select>
            )}
            {!client && (
              <Select label="Client" name="client" defaultValue={options.client}>
                <option value="">All clients</option>
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </Select>
            )}
            {!home && (
              <Select label="Due date" name="time" defaultValue={options.time}>
                <option value="any">Any time</option>
                <option value="today">Due by today</option>
                <option value="later">Upcoming</option>
              </Select>
            )}
            <Select label="Sort by" name="sort" defaultValue={options.sort}>
              <option value="due">Due date and time</option>
              {!area && <option value="area">Workspace</option>}
              {!client && <option value="client">Client name</option>}
            </Select>
            <div className="actions">
              <Button
                variant="ghost"
                onClick={() => {
                  setOptions(initial)
                  setShowFilter(false)
                }}
              >
                Reset
              </Button>
              <Button variant="primary" type="submit">
                Apply filters
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </Card>
  )
}
