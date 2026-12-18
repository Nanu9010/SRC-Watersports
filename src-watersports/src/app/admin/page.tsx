'use client'

import { useEffect, useState } from 'react'
import { LogOut, RefreshCw, ShieldCheck } from 'lucide-react'

interface EnquiryRow {
  id: string
  reference: string
  fullName: string
  whatsappPhone: string
  preferredDate: string
  preferredTime: string
  totalGuests: number
  status: string
  knownSubtotalInr: number
  whatsappMessage: string
  createdAt: string
}

interface ExperienceRow {
  id: string
  title: string
  kind: string
  priceBasis: string
  priceInr: number | null
  status: string
  availabilityStatus: string
}

interface SiteSettingsRow {
  phonePrimary: string
  phoneSecondary: string
  whatsappDigits: string | null
  whatsappVerified: boolean
  ga4Id: string | null
  googleAdsId: string | null
  metaPixelId: string | null
}

interface BlockedDateRow {
  id: string
  date: string
  reason: string
}

export default function AdminPage() {
  const [authenticated, setAuthenticated] = useState<boolean | null>(null)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [authError, setAuthError] = useState<string | null>(null)

  const [tab, setTab] = useState<'enquiries' | 'catalogue' | 'settings'>('enquiries')
  const [enquiries, setEnquiries] = useState<EnquiryRow[]>([])
  const [experiences, setExperiences] = useState<ExperienceRow[]>([])
  const [settings, setSettings] = useState<SiteSettingsRow | null>(null)
  const [blockedDates, setBlockedDates] = useState<BlockedDateRow[]>([])
  const [newBlockDate, setNewBlockDate] = useState('')
  const [statusMessage, setStatusMessage] = useState<string | null>(null)

  const loadDashboard = async () => {
    const [enqRes, expRes, setRes] = await Promise.all([
      fetch('/api/admin/enquiries'),
      fetch('/api/admin/experiences'),
      fetch('/api/admin/settings'),
    ])
    if (enqRes.status === 401) {
      setAuthenticated(false)
      return
    }
    setAuthenticated(true)
    const enqData = await enqRes.json()
    const expData = await expRes.json()
    const setData = await setRes.json()
    setEnquiries(enqData.enquiries || [])
    setExperiences(expData.experiences || [])
    setSettings(setData.settings || null)
    setBlockedDates(setData.blockedDates || [])
  }

  useEffect(() => {
    loadDashboard()
  }, [])

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setAuthError(null)
    const res = await fetch('/api/admin/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    })
    if (!res.ok) {
      const data = await res.json()
      setAuthError(data.error || 'Sign-in failed')
      return
    }
    await loadDashboard()
  }

  const handleLogout = async () => {
    await fetch('/api/admin/auth', { method: 'DELETE' })
    setAuthenticated(false)
  }

  const updateEnquiryStatus = async (id: string, status: string) => {
    await fetch('/api/admin/enquiries', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    })
    setStatusMessage('Enquiry status updated.')
    await loadDashboard()
  }

  const updateExperienceRate = async (id: string, priceInr: number | null, priceBasis: string) => {
    await fetch('/api/admin/experiences', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, priceInr, priceBasis }),
    })
    setStatusMessage('Experience rate updated.')
    await loadDashboard()
  }

  const saveSettings = async (patch: Record<string, unknown>) => {
    const res = await fetch('/api/admin/settings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    })
    if (res.ok) {
      setStatusMessage('Settings saved.')
      await loadDashboard()
    }
  }

  if (authenticated === null) {
    return <div className="p-8 text-center text-sm text-slate-600">Loading admin dashboard...</div>
  }

  if (!authenticated) {
    return (
      <div className="mx-auto max-w-md px-4 py-16">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2 text-[#0B3B5B]">
            <ShieldCheck className="h-6 w-6 text-[#E85D3F]" />
            <h1 className="text-xl font-extrabold">SRC Owner Sign-In</h1>
          </div>
          <p className="mt-1 text-xs text-slate-600">
            Private dashboard. Public registration is disabled.
          </p>

          {authError && (
            <div role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-xs font-semibold text-red-700">
              {authError}
            </div>
          )}

          <form onSubmit={handleLogin} className="mt-5 space-y-4">
            <div>
              <label htmlFor="admin-email" className="block text-xs font-bold uppercase text-slate-600">
                Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 px-3 text-sm"
              />
            </div>
            <div>
              <label htmlFor="admin-password" className="block text-xs font-bold uppercase text-slate-600">
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 px-3 text-sm"
              />
            </div>
            <button
              type="submit"
              className="min-h-[44px] w-full rounded-xl bg-[#0B3B5B] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#082c44]"
            >
              Sign in
            </button>
          </form>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0B3B5B]">SRC Owner Dashboard</h1>
          <p className="text-xs text-slate-600">Manage enquiries, rates, blocked dates, and WhatsApp settings.</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadDashboard}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 text-xs font-bold text-slate-700"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-slate-800 px-3 text-xs font-bold text-white"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign out
          </button>
        </div>
      </div>

      {statusMessage && (
        <div className="mt-4 rounded-xl bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-800">
          {statusMessage}
        </div>
      )}

      {/* Overview Stats */}
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-bold text-slate-500">New enquiries</p>
          <p className="mt-1 text-2xl font-extrabold text-[#E85D3F]">
            {enquiries.filter((e) => e.status === 'NEW').length}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-bold text-slate-500">Confirmed</p>
          <p className="mt-1 text-2xl font-extrabold text-emerald-700">
            {enquiries.filter((e) => e.status === 'CONFIRMED').length}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-bold text-slate-500">Published items</p>
          <p className="mt-1 text-2xl font-extrabold text-[#0B3B5B]">
            {experiences.filter((e) => e.status === 'PUBLISHED').length}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-bold text-slate-500">WhatsApp status</p>
          <p className="mt-1 text-sm font-extrabold text-slate-800">
            {settings?.whatsappVerified ? 'Verified' : 'Needs verification'}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-6 flex gap-2 border-b border-slate-200 pb-2">
        {(['enquiries', 'catalogue', 'settings'] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`min-h-[40px] rounded-xl px-4 text-sm font-bold capitalize ${
              tab === t ? 'bg-[#0B3B5B] text-white' : 'bg-white text-slate-700'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'enquiries' && (
        <div className="mt-6 space-y-3">
          {enquiries.length === 0 ? (
            <p className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
              No enquiries yet.
            </p>
          ) : (
            enquiries.map((enq) => (
              <div key={enq.id} className="rounded-2xl border border-slate-200 bg-white p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-xs font-extrabold text-[#E85D3F]">#{enq.reference}</span>
                    <h2 className="text-base font-bold text-[#0B3B5B]">{enq.fullName}</h2>
                    <p className="text-xs text-slate-600">
                      {enq.whatsappPhone} • {enq.preferredDate} ({enq.preferredTime}) • {enq.totalGuests} guests
                    </p>
                  </div>
                  <select
                    value={enq.status}
                    onChange={(e) => updateEnquiryStatus(enq.id, e.target.value)}
                    className="min-h-[40px] rounded-xl border border-slate-300 bg-white px-3 text-xs font-bold"
                  >
                    <option value="NEW">New</option>
                    <option value="CONTACTED">Contacted</option>
                    <option value="CONFIRMED">Confirmed</option>
                    <option value="COMPLETED">Completed</option>
                    <option value="CANCELLED">Cancelled</option>
                  </select>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'catalogue' && (
        <div className="mt-6 space-y-3">
          {experiences.map((exp) => (
            <div key={exp.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4">
              <div>
                <span className="text-xs font-bold uppercase text-slate-500">{exp.kind}</span>
                <h2 className="text-sm font-bold text-[#0B3B5B]">{exp.title}</h2>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  defaultValue={exp.priceInr ?? ''}
                  placeholder="Quote only"
                  onBlur={(e) => {
                    const val = e.target.value ? Number(e.target.value) : null
                    updateExperienceRate(exp.id, val, val === null ? 'QUOTE_ONLY' : exp.priceBasis)
                  }}
                  className="min-h-[40px] w-28 rounded-xl border border-slate-300 px-3 text-xs font-bold"
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'settings' && settings && (
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
            <h2 className="text-base font-bold text-[#0B3B5B]">WhatsApp &amp; Contact</h2>
            <div>
              <label className="block text-xs font-bold text-slate-600">WhatsApp Digits (international, digits only)</label>
              <input
                type="text"
                defaultValue={settings.whatsappDigits || ''}
                onBlur={(e) => saveSettings({ whatsappDigits: e.target.value })}
                className="mt-1 min-h-[40px] w-full rounded-xl border border-slate-300 px-3 text-sm"
              />
            </div>
            <label className="flex items-center gap-2 text-sm font-semibold">
              <input
                type="checkbox"
                checked={settings.whatsappVerified}
                onChange={(e) => saveSettings({ whatsappVerified: e.target.checked })}
                className="h-4 w-4"
              />
              <span>Mark WhatsApp recipient as verified</span>
            </label>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
            <h2 className="text-base font-bold text-[#0B3B5B]">Blocked Dates (IST)</h2>
            <div className="flex gap-2">
              <input
                type="date"
                value={newBlockDate}
                onChange={(e) => setNewBlockDate(e.target.value)}
                className="min-h-[40px] flex-1 rounded-xl border border-slate-300 px-3 text-sm"
              />
              <button
                type="button"
                onClick={() => {
                  if (newBlockDate) {
                    saveSettings({ blockDate: newBlockDate })
                    setNewBlockDate('')
                  }
                }}
                className="min-h-[40px] rounded-xl bg-[#0B3B5B] px-4 text-xs font-bold text-white"
              >
                Block date
              </button>
            </div>
            <ul className="space-y-2 text-xs">
              {blockedDates.map((b) => (
                <li key={b.id} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2">
                  <span>{b.date} — {b.reason}</span>
                  <button
                    type="button"
                    onClick={() => saveSettings({ unblockDateId: b.id })}
                    className="font-bold text-red-600 hover:underline"
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  )
}
