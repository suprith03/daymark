import { StrictMode, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  Bell,
  Check,
  ChevronDown,
  ChevronRight,
  Command,
  Eye,
  House,
  Menu,
  PanelLeft,
  Plus,
  Search,
  Settings2,
  SwatchBook,
  X,
} from 'lucide-react'
import { createWorkspace, getClient, meetings, notices, clients } from './data'
import { visibleAreas, type View, type WorkItem, type Workspace } from './model'
import { AreaIcon, Avatar, Button, IconButton, Logo, Modal } from './ui'
import { storageKey, WorkspaceContext, useWorkspace, type Overlay } from './workspace'
import { Home, AreaPage, ClientPage, Settings } from './pages'
import { Overlays } from './overlays'
import { DesignSystem } from './DesignSystem'
import './system.css'
import './app.css'
import './responsive.css'

function Sidebar() {
  const { areas, workspace, open, go } = useWorkspace()
  const route = currentPath()
  const active =
    route.startsWith('clients/') && !workspace.pins.includes(route.split('/')[1])
      ? 'clients'
      : route
  const nav = (path: string, label: string, icon: React.ReactNode) => (
    <a
      key={path}
      href={'#/' + path}
      aria-current={active === path ? 'page' : undefined}
      onClick={(e) => {
        if (!e.metaKey && !e.ctrlKey) {
          e.preventDefault()
          go(path)
        }
      }}
    >
      {icon}
      {label}
    </a>
  )
  return (
    <div className="side-content">
      <a href="#/home" className="brand" onClick={() => open(null)}>
        <img width="33" height="30" alt="" src="/daymark.svg" />
        Daymark
      </a>
      <button className="search-launch" onClick={() => open({ kind: 'search' })}>
        <Search size={17} />
        Search{' '}
        <kbd>
          <Command size={12} /> K
        </kbd>
      </button>
      <Button variant="ghost" className="mobile-view" onClick={() => open({ kind: 'view' })}>
        <Eye size={16} />
        {workspace.view} view
        <ChevronDown size={14} />
      </Button>
      <nav aria-label="Workspace">
        {nav('home', 'Home', <House size={18} />)}
        <div className="section-label">Workspace</div>
        {areas.map((area) => nav(area.toLowerCase(), area, <AreaIcon area={area} />))}
        <div className="section-label between">
          Pinned clients
          <IconButton label="Manage pinned clients" onClick={() => open({ kind: 'pins' })}>
            <Plus size={16} />
          </IconButton>
        </div>
        {workspace.pins.map((id) =>
          nav('clients/' + id, getClient(id).name, <Logo id={id} size={19} />),
        )}
        {!workspace.pins.length && (
          <button className="pin-suggestion" onClick={() => open({ kind: 'pins' })}>
            Pin a client
          </button>
        )}
      </nav>
      <nav className="lower-nav" aria-label="Preferences">
        {nav('design-system', 'Design system', <SwatchBook size={18} />)}
        {nav('settings', 'Settings', <Settings2 size={18} />)}
      </nav>
      <button className="profile" onClick={() => open({ kind: 'view' })}>
        <Avatar name="Alex Morgan" size={35} />
        <span>
          <strong>Alex Morgan</strong>
          <span className="meta">
            {workspace.view === 'Admin' ? 'Workspace admin' : 'Project editor'}
          </span>
        </span>
        <ChevronDown size={16} />
      </button>
    </div>
  )
}

function currentPath() {
  return window.location.hash.replace(/^#\/?/, '') || 'home'
}
function loadWorkspace(): Workspace {
  try {
    const data = window.localStorage.getItem(storageKey)
    if (data) return JSON.parse(data)
  } catch {
    /* Browsers can disable local storage. The session remains usable. */
  }
  return createWorkspace()
}

function App() {
  const [workspace, setWorkspace] = useState(loadWorkspace)
  const [path, setPath] = useState(currentPath)
  const [dialog, open] = useState<Overlay | null>(null)
  const [collapsed, setCollapsed] = useState(false)
  const [toast, setToast] = useState<{ message: string; undo?: () => void } | null>(null)
  const [temporary, setTemporary] = useState(false)
  const main = useRef<HTMLElement>(null)
  const areas = visibleAreas(workspace.view)
  const items = workspace.items.filter((i) => areas.includes(i.area))
  const events = meetings.filter((m) => areas.includes(m.area))
  const unread = notices.filter(
    (n) => areas.includes(n.area) && !workspace.read.includes(n.id),
  ).length
  const [root, sub] = path.split('/')
  const area = areas.find((a) => a.toLowerCase() === root)
  const client = root === 'clients' ? clients.find((c) => c.id === sub) : undefined
  const title =
    area ||
    (
      { settings: 'Settings', 'design-system': 'Design system', home: 'Home' } as Record<
        string,
        string
      >
    )[root] ||
    'Home'
  const patch = (changes: Partial<Workspace>) => setWorkspace((w) => ({ ...w, ...changes }))
  function go(route: string) {
    open(null)
    window.location.hash = '/' + route
    if (route === path) window.scrollTo(0, 0)
  }
  const notify = (message: string, undo?: () => void) => setToast({ message, undo })
  function switchView(view: View) {
    if (!visibleAreas(view).some((a) => a === area) && area) go('home')
    patch({ view })
    open(null)
    notify(view + ' view enabled')
  }
  function togglePin(id: string) {
    const pins = workspace.pins
    patch({ pins: pins.includes(id) ? pins.filter((p) => p !== id) : [...pins, id] })
  }
  function saveItem(next: WorkItem) {
    const old = workspace.items.find((i) => i.id === next.id)
    patch({
      items: old
        ? workspace.items.map((i) => (i.id === next.id ? next : i))
        : [...workspace.items, next],
    })
    open(null)
    const message = !old
      ? 'Item created'
      : old.done !== next.done
        ? next.done
          ? 'Item completed'
          : 'Item reopened'
        : 'Item updated'
    notify(message, () =>
      setWorkspace((w) => ({
        ...w,
        items: old
          ? w.items.map((i) => (i.id === old.id ? old : i))
          : w.items.filter((i) => i.id !== next.id),
      })),
    )
  }
  function reset() {
    setWorkspace(createWorkspace())
    go('home')
    notify('Sample workspace restored')
  }
  function create() {
    open({ kind: 'edit', client: client?.id, area: client ? undefined : area })
  }

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(workspace))
      setTemporary(false)
    } catch {
      setTemporary(true)
    }
  }, [workspace])
  useEffect(() => {
    const route = () => {
      setPath(currentPath())
      open(null)
      window.scrollTo(0, 0)
      main.current?.focus({ preventScroll: true })
    }
    window.addEventListener('hashchange', route)
    return () => window.removeEventListener('hashchange', route)
  }, [])
  useEffect(() => {
    document.title = (client?.name || title) + ' · Daymark'
    if ((title === 'Home' && path !== 'home') || (sub && !client) || path.split('/').length > 2)
      go('home')
  }, [title, path, client])
  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(null), 4500)
    return () => clearTimeout(timer)
  }, [toast])
  useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if (document.querySelector('dialog[open]')) return
      if (e.key.toLowerCase() === 'k' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault()
        if (!dialog) open({ kind: 'search' })
        return
      }
      if (
        dialog ||
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        (e.target as Element)?.matches('input,select,textarea,[contenteditable]')
      )
        return
      if (e.key === 'n') {
        e.preventDefault()
        create()
      }
      if (e.key === '/') {
        e.preventDefault()
        open({ kind: 'search' })
      }
    }
    window.addEventListener('keydown', shortcut)
    return () => window.removeEventListener('keydown', shortcut)
  })

  return (
    <WorkspaceContext.Provider
      value={{
        workspace,
        areas,
        items,
        patch,
        events,
        open,
        go,
        notify,
        switchView,
        togglePin,
        saveItem,
        reset,
      }}
    >
      <a
        href="#main"
        className="skip-link"
        onClick={(e) => {
          e.preventDefault()
          main.current?.focus()
        }}
      >
        Skip to content
      </a>
      <div className={'shell' + (collapsed ? ' collapsed' : '')}>
        <aside className="side">
          <Sidebar />
        </aside>
        <div className="workspace">
          <header className="bar between">
            <div className="flex crumbs">
              <div className="side-toggle">
                <IconButton
                  label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                  onClick={() => setCollapsed(!collapsed)}
                >
                  <PanelLeft size={18} />
                </IconButton>
              </div>
              <div className="mobile-only">
                <IconButton label="Open navigation" onClick={() => open({ kind: 'menu' })}>
                  <Menu size={20} />
                </IconButton>
              </div>
              <span className="divider" />
              {client ? (
                <>
                  <a className="muted" href="#/clients">
                    Clients
                  </a>
                  <ChevronRight size={14} />
                  <span>{client.name}</span>
                </>
              ) : (
                <span>{title}</span>
              )}
            </div>
            <div className="flex tools">
              <div className="small-search">
                <IconButton label="Search workspace" onClick={() => open({ kind: 'search' })}>
                  <Search size={18} />
                </IconButton>
              </div>
              <Button
                variant="ghost"
                className="view-switch"
                onClick={() => open({ kind: 'view' })}
              >
                <Eye size={16} />
                {workspace.view} view
                <ChevronDown size={14} />
              </Button>
              <span className="divider" />
              <IconButton
                label={unread ? 'Notifications, ' + unread + ' unread' : 'Notifications'}
                onClick={() => open({ kind: 'notifications' })}
              >
                <Bell size={19} />
                {unread > 0 && <span className="unread" />}
              </IconButton>
              <Button className="new-item" variant="primary" onClick={create} aria-label="New item">
                <Plus size={17} />
                <span>New item</span>
              </Button>
            </div>
          </header>
          <main ref={main} tabIndex={-1} id="main" key={path + workspace.view}>
            {temporary && (
              <div className="storage-warning" role="alert">
                Browser storage is unavailable. Changes will last for this session only.
              </div>
            )}
            {client ? (
              <ClientPage client={client} />
            ) : area ? (
              <AreaPage area={area} />
            ) : root === 'design-system' ? (
              <DesignSystem />
            ) : root === 'settings' ? (
              <Settings />
            ) : (
              <Home />
            )}
          </main>
        </div>
      </div>
      {dialog?.kind === 'menu' ? (
        <Modal title="Navigation" className="mobile-nav" onClose={() => open(null)}>
          <Sidebar />
        </Modal>
      ) : (
        dialog && <Overlays key={dialog.kind} overlay={dialog} />
      )}
      {toast && (
        <div className="toast flex" role="status">
          <Check size={17} />
          {toast.message}
          {toast.undo && (
            <button
              onClick={() => {
                toast.undo?.()
                setToast(null)
              }}
            >
              Undo
            </button>
          )}
          <IconButton label="Dismiss" onClick={() => setToast(null)}>
            <X size={16} />
          </IconButton>
        </div>
      )}
    </WorkspaceContext.Provider>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
