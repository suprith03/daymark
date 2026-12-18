import { useState, type CSSProperties } from 'react'
import { Check, Plus, Search } from 'lucide-react'
import { Alert, AreaIcon, Button, Card, Empty, Input, TableRow, Tag, Tabs } from './ui'

const colors = [
  'ink',
  'muted',
  'border',
  'panel',
  'accent',
  'active',
  'blue',
  'sky',
  'green',
  'mint',
]
const scale = [
  ['display', 'Page title'],
  ['title', 'Section heading'],
  ['subtitle', 'Card heading'],
  ['body', 'Body and work items'],
  ['small', 'Navigation and controls'],
  ['caption', 'Metadata and status'],
]
function token(name: string) {
  return getComputedStyle(document.documentElement)
    .getPropertyValue('--' + name)
    .trim()
}
export function DesignSystem() {
  const [selected, setSelected] = useState(false)
  const [message, setMessage] = useState('New item')
  const [text, setText] = useState('')
  const [tab, setTab] = useState<'open' | 'done'>('open')
  return (
    <div className="frame page stack system">
      <h1>Design system</h1>
      <Card className="stack">
        <h2>Colours</h2>
        <div className="swatches">
          {colors.map((name) => (
            <div key={name}>
              <div className="swatch" style={{ background: 'var(--' + name + ')' }} />
              <strong>{name}</strong>
              <p className="meta">{token(name).toUpperCase()}</p>
            </div>
          ))}
        </div>
      </Card>
      <div className="foundations">
        <Card className="stack">
          <h2>Type scale · Inter</h2>
          {scale.map(([size, label]) => (
            <div className="between" key={size}>
              <span
                style={{
                  fontSize: 'var(--' + size + ')',
                  fontWeight: ['display', 'title', 'subtitle'].includes(size) ? 620 : 440,
                  letterSpacing: size === 'display' ? '-0.045em' : 'inherit',
                }}
              >
                {label}
              </span>
              <span className="meta">{size === 'display' ? '28–38px' : token(size)}</span>
            </div>
          ))}
        </Card>
        <Card className="stack">
          <h2>Spacing</h2>
          {[1, 2, 3, 4, 5, 6, 8, 10].map((i) => (
            <div className="space-token" key={i}>
              <span>s{i}</span>
              <span style={{ '--size': 'var(--s' + i + ')' } as CSSProperties} />
              {token('s' + i)}
            </div>
          ))}
        </Card>
      </div>
      <h2>Components</h2>
      <div className="examples">
        <Card className="stack">
          <h3>Button</h3>
          <div className="flex">
            <Button
              variant="primary"
              onClick={() => setMessage(message === 'New item' ? 'Added' : 'New item')}
            >
              {message === 'Added' ? <Check size={16} /> : <Plus size={16} />}
              {message}
            </Button>
            <Button onClick={() => setMessage('New item')}>Reset</Button>
            <Button disabled>Disabled</Button>
          </div>
        </Card>
        <Card className="stack">
          <h3>Input</h3>
          <Input
            label="Project"
            placeholder="Enter a project name"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
        </Card>
        <Card className="stack">
          <h3>Table row</h3>
          <TableRow
            icon={<AreaIcon area="Projects" tile />}
            title={text.trim() || 'Review homepage'}
            meta="Northstar"
            onClick={() => setSelected(!selected)}
            status={
              <Tag tone={selected ? 'done' : 'us'}>{selected ? 'Completed' : 'Waiting on us'}</Tag>
            }
          />
        </Card>
        <Card className="stack">
          <h3>Status tag</h3>
          <div className="flex">
            <Tag tone="us">Waiting on us</Tag>
            <Tag tone="client">Waiting on client</Tag>
            <Tag tone="done">Completed</Tag>
          </div>
        </Card>
        <Card className="stack">
          <h3>Card</h3>
          <Card className="sample-card stack">
            <strong>Northstar weekly sync</strong>
            <p className="meta">Today, 10:00 AM</p>
          </Card>
        </Card>
        <Card className="stack">
          <h3>Tabs</h3>
          <Tabs
            label="Example tabs"
            tabs={[
              { id: 'open', label: 'Open', count: 2 },
              { id: 'done', label: 'Completed', count: 1 },
            ]}
            value={tab}
            onChange={setTab}
          />
          <p className="muted">
            {tab === 'open' ? 'Two items need attention.' : 'One item is complete.'}
          </p>
        </Card>
        <Card className="stack">
          <h3>Empty state</h3>
          <Empty title="No results">
            <span className="flex">
              <Search size={15} />
              Try a different search term.
            </span>
          </Empty>
        </Card>
        <Card className="stack">
          <h3>Alert</h3>
          <Alert>The launch review starts in 10 minutes.</Alert>
          <Alert success>Your changes are saved.</Alert>
        </Card>
      </div>
    </div>
  )
}
