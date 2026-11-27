import { Building2, Globe, Mail, MapPin, Phone } from 'lucide-react'
import type { ReactNode } from 'react'
import type { User } from '../../api/types'
import { Avatar } from '../../components/ui/Avatar'

/** Profile header for the selected user. */
export function UserCard({ user }: { user: User }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5 dark:border-slate-800 dark:bg-slate-900/50">
      <div className="flex items-center gap-4">
        <Avatar seed={user.id} name={user.name} size="lg" />
        <div className="min-w-0">
          {/* Focus target when the detail replaces the list on mobile (see App). */}
          <h2
            id="user-detail-heading"
            tabIndex={-1}
            className="truncate text-lg font-semibold outline-none"
          >
            {user.name}
          </h2>
          <p className="truncate text-sm text-slate-500 dark:text-slate-400">@{user.username}</p>
        </div>
      </div>
      <dl className="mt-4 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
        <Detail icon={<Mail />} label="Email">
          <a href={`mailto:${user.email}`} className="hover:underline">
            {user.email}
          </a>
        </Detail>
        <Detail icon={<Phone />} label="Phone">
          {user.phone}
        </Detail>
        <Detail icon={<Globe />} label="Website">
          <a
            href={`https://${user.website}`}
            target="_blank"
            rel="noreferrer"
            className="hover:underline"
          >
            {user.website}
          </a>
        </Detail>
        <Detail icon={<MapPin />} label="City">
          {user.address.city}
        </Detail>
        <Detail icon={<Building2 />} label="Company" wide>
          {user.company.name}
          <span className="text-slate-400 dark:text-slate-500"> · {user.company.catchPhrase}</span>
        </Detail>
      </dl>
    </div>
  )
}

/** One term/description pair: the icon is the visual label, the text label is for screen readers. */
function Detail({
  icon,
  label,
  wide,
  children,
}: {
  icon: ReactNode
  label: string
  wide?: boolean
  children: ReactNode
}) {
  return (
    <div className={wide ? 'flex min-w-0 gap-2 sm:col-span-2' : 'flex min-w-0 gap-2'}>
      <dt className="shrink-0 text-slate-400 [&>svg]:size-4 [&>svg]:translate-y-0.5">
        {icon}
        <span className="sr-only">{label}</span>
      </dt>
      <dd className="min-w-0 truncate text-slate-700 dark:text-slate-300">{children}</dd>
    </div>
  )
}
