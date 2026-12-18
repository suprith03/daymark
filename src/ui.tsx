import {
  useEffect,
  useId,
  useRef,
  type ReactNode,
  type ButtonHTMLAttributes,
  type ComponentProps,
} from 'react'
import {
  Check,
  CheckCircle2,
  CircleDashed,
  FolderKanban,
  Info,
  TrendingUp,
  UserRoundPlus,
  UsersRound,
  Wallet,
  X,
} from 'lucide-react'
import { type Area, type WorkItem, statusLabel } from './model'

export const areaIcons = {
  Projects: FolderKanban,
  Clients: UsersRound,
  Finance: Wallet,
  Hiring: UserRoundPlus,
  Sales: TrendingUp,
}
export function AreaIcon({ area, tile = false }: { area: Area; tile?: boolean }) {
  const Icon = areaIcons[area]
  return (
    <span className={tile ? 'area tile' : 'area'} data-area={area}>
      <Icon size={tile ? 20 : 18} />
    </span>
  )
}

export function Logo({ id, size = 22 }: { id: string; size?: number }) {
  return (
    <svg
      aria-hidden="true"
      className={'logo ' + id}
      viewBox="0 0 32 32"
      width={size}
      height={size}
      fill="currentColor"
    >
      {id === 'northstar' && (
        <path d="m16 2 2.3 8.5 7.6-4.4-4.4 7.6L30 16l-8.5 2.3 4.4 7.6-7.6-4.4L16 30l-2.3-8.5-7.6 4.4 4.4-7.6L2 16l8.5-2.3-4.4-7.6 7.6 4.4Z" />
      )}
      {id === 'forma' && <path d="M6 26H1L14 6h5zm9 0H9L22 6h6zm13 0H18l10-15z" />}
      {id === 'layers' && (
        <path d="m3 11 13-7 13 7-13 7ZM3 16l3-1.6 10 5.4 10-5.4 3 1.6-13 7zm0 5 3-1.6 10 5.4 10-5.4 3 1.6-13 7z" />
      )}
      {id === 'orbit' && (
        <g fill="none" stroke="currentColor" strokeWidth="2.5">
          <circle cx="16" cy="16" r="9" />
          <ellipse cx="16" cy="16" ry="5" rx="15" transform="rotate(-36 16 16)" />
        </g>
      )}
      {id === 'lumen' && <path d="m18 3-12 16h8l-1 10 13-17h-9z" />}
    </svg>
  )
}

export function Avatar({ name, size = 32 }: { name: string; size?: number }) {
  const alex = name === 'Alex Morgan',
    maya = name === 'Maya Chen'
  return (
    <span className="avatar" aria-hidden="true" style={{ width: size, height: size }}>
      {alex || maya ? (
        <svg viewBox="0 0 40 40" width={size} height={size} fill="none">
          <rect width="40" height="40" fill={alex ? '#ecd6ba' : '#d7e2dd'} />
          {maya && <path fill="#302928" d="M5 34Q7 27 7 17C6 1 30-3 32 16Q32 24 37 34Z" />}
          <path fill={alex ? '#35473e' : '#bf6847'} d="M2 42Q4 31 16 30H24Q36 31 38 42Z" />
          <path fill="#e69b71" d="M16 25v6q4 6 8 0v-6Z" />
          <path
            fill={alex ? '#eeb084' : '#f4bb97'}
            d="M10 16Q10 6 20 6T30 16V18C34 15 33 23 29 23Q26 30 20 30Q14 30 11 23C7 23 6 15 10 18Z"
          />
          <path
            fill="#2c2624"
            d={
              alex
                ? 'M10 19Q6 13 9 9Q8 6 12 6Q13 3 17 4Q21 0 24 4Q31 3 30 8Q34 12 30 19L28 18L27 12Q17 15 13 12L12 18Z'
                : 'M9 21C4 0 34-3 31 22Q29 13 20 10Q17 15 11 17L11 23Z'
            }
          />
          {alex && (
            <path
              stroke="#4b3327"
              strokeWidth="1.1"
              d="M10 18h3m5 0h4m5 0h3M12 17h6v2a3 3 0 0 1-6 0Zm10 0h6v2a3 3 0 0 1-6 0Z"
            />
          )}
          <path
            stroke="#3d2820"
            strokeWidth="1.5"
            strokeLinecap="round"
            d="M15.5 18.4v.6m9-.6v.6M18 25q2 1.5 4 0"
          />
        </svg>
      ) : (
        name
          .split(' ')
          .map((n) => n[0])
          .join('')
      )}
    </span>
  )
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
  compact?: boolean
}
export function Button({
  variant = 'secondary',
  compact = false,
  className = '',
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={['btn', variant, compact ? 'compact' : '', className].join(' ')}
      {...props}
    />
  )
}
export function IconButton({ label, children, ...props }: ButtonProps & { label: string }) {
  return (
    <Button variant="ghost" className="icon-btn" title={label} aria-label={label} {...props}>
      {children}
    </Button>
  )
}

export function Input({ label, ...props }: ComponentProps<'input'> & { label: string }) {
  return (
    <label className="field">
      {label}
      <input {...props} />
    </label>
  )
}
export function Select({ label, ...props }: ComponentProps<'select'> & { label: string }) {
  return (
    <label className="field">
      {label}
      <select {...props} />
    </label>
  )
}
export function Card({ className = '', ...props }: ComponentProps<'section'>) {
  return <section className={'card ' + className} {...props} />
}
export function Tag({
  tone,
  children,
}: {
  tone: 'us' | 'client' | 'done' | 'neutral'
  children: ReactNode
}) {
  return (
    <span className={'tag ' + tone}>
      {tone === 'done' ? <Check size={13} /> : <span className="dot" />}
      {children}
    </span>
  )
}
export function Status({ item }: { item: WorkItem }) {
  return <Tag tone={item.done ? 'done' : item.owner}>{statusLabel(item)}</Tag>
}
export type Tab<T extends string> = { id: T; label: string; count?: number }
export function Tabs<T extends string>({
  tabs,
  value,
  onChange,
  label,
}: {
  tabs: Tab<T>[]
  value: T
  onChange: (id: T) => void
  label: string
}) {
  return (
    <div className="tabs" role="group" aria-label={label}>
      {tabs.map((t) => (
        <button
          key={t.id}
          type="button"
          aria-pressed={value === t.id}
          onClick={() => onChange(t.id)}
        >
          {t.label}
          {typeof t.count === 'number' && <span className="tab-count">{t.count}</span>}
        </button>
      ))}
    </div>
  )
}
export function Empty({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="empty">
      <CircleDashed size={26} />
      <h3>{title}</h3>
      {children}
    </div>
  )
}
export function Alert({ children, success = false }: { children: ReactNode; success?: boolean }) {
  return (
    <div className={'alert' + (success ? ' success' : '')} role="status">
      {success ? <CheckCircle2 size={18} /> : <Info size={18} />}
      <div>{children}</div>
    </div>
  )
}
export function TableRow({
  icon,
  title,
  meta,
  status,
  due,
  actions,
  onClick,
}: {
  icon: ReactNode
  title: string
  meta: ReactNode
  status?: ReactNode
  due?: ReactNode
  actions?: ReactNode
  onClick: () => void
}) {
  return (
    <div className="table-row">
      <button type="button" className="row-link" onClick={onClick}>
        {icon}
        <span className="row-info">
          <strong>{title}</strong>
          <span className="meta">{meta}</span>
        </span>
        {status && <span className="row-state">{status}</span>}
        {due && <span className="row-due">{due}</span>}
      </button>
      {actions}
    </div>
  )
}

// Native dialog supplies the focus trap, background inertness and Escape handling.
export function Modal({
  title,
  onClose,
  children,
  className = '',
}: {
  title: string
  onClose: () => void
  children: ReactNode
  className?: string
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const id = useId()
  useEffect(() => {
    const el = ref.current!
    el.showModal()
    el.querySelector<HTMLElement>('[data-initial-focus]')?.focus()
    return () => el.close()
  }, [])
  return (
    <dialog
      ref={ref}
      className={className}
      aria-labelledby={id}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClick={(e) => {
        if (e.target === ref.current) onClose()
      }}
    >
      <div className="dialog-inner">
        <div className="between dialog-head">
          <h2 id={id}>{title}</h2>
          <IconButton label="Close" onClick={onClose}>
            <X size={19} />
          </IconButton>
        </div>
        {children}
      </div>
    </dialog>
  )
}
