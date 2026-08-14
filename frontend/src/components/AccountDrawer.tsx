import { useState } from 'react'

type SectionKey = 'profile' | 'settings' | 'subscription' | 'preferences'

function UserIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  )
}

function SettingsIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  )
}

function CardIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="1" y="4" width="22" height="16" rx="2" ry="2" />
      <line x1="1" y1="10" x2="23" y2="10" />
    </svg>
  )
}

function SlidersIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="4" y1="21" x2="4" y2="14" />
      <line x1="4" y1="10" x2="4" y2="3" />
      <line x1="12" y1="21" x2="12" y2="12" />
      <line x1="12" y1="8" x2="12" y2="3" />
      <line x1="20" y1="21" x2="20" y2="16" />
      <line x1="20" y1="12" x2="20" y2="3" />
      <line x1="1" y1="14" x2="7" y2="14" />
      <line x1="9" y1="8" x2="15" y2="8" />
      <line x1="17" y1="16" x2="23" y2="16" />
    </svg>
  )
}

function CloseIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  )
}

function Chevron({ open }: { open: boolean }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`drawer-chevron${open ? ' drawer-chevron-open' : ''}`}
    >
      <polyline points="6 9 12 15 18 9" />
    </svg>
  )
}

function ToggleRow({ label, checked, onChange }: { label: string; checked: boolean; onChange: (value: boolean) => void }) {
  return (
    <div className="drawer-toggle-row">
      <span>{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        className={`toggle-switch${checked ? ' toggle-switch-on' : ''}`}
        onClick={() => onChange(!checked)}
      >
        <span className="toggle-switch-knob" />
      </button>
    </div>
  )
}

function PreferenceRow({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: string
  options: string[]
  onChange: (value: string) => void
}) {
  return (
    <label className="drawer-preference-row">
      <span>{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  )
}

interface AccountDrawerProps {
  open: boolean
  onClose: () => void
}

export function AccountDrawer({ open, onClose }: AccountDrawerProps) {
  const [openSection, setOpenSection] = useState<SectionKey | null>(null)

  const [pushNotifications, setPushNotifications] = useState(true)
  const [orderConfirmationEmails, setOrderConfirmationEmails] = useState(true)
  const [deliverySmsAlerts, setDeliverySmsAlerts] = useState(false)
  const [weeklyInventoryReport, setWeeklyInventoryReport] = useState(true)
  const [darkMode, setDarkMode] = useState(false)

  const [defaultSupplier, setDefaultSupplier] = useState('Lowest Price')
  const [deliveryWindow, setDeliveryWindow] = useState('Morning (7-11 AM)')
  const [autoReorder, setAutoReorder] = useState('Off')
  const [currency, setCurrency] = useState('USD ($)')
  const [language, setLanguage] = useState('English')
  const [orderThresholdAlert, setOrderThresholdAlert] = useState('10 units')

  if (!open) return null

  const toggleSection = (key: SectionKey) => {
    setOpenSection((prev) => (prev === key ? null : key))
  }

  return (
    <div className="drawer-overlay" onClick={onClose}>
      <div className="drawer-panel" onClick={(event) => event.stopPropagation()}>
        <button type="button" className="drawer-close" onClick={onClose} aria-label="Close menu">
          <CloseIcon />
        </button>

        <div className="drawer-profile">
          <span className="drawer-profile-avatar">
            <UserIcon />
          </span>
          <div>
            <strong>Business Owner</strong>
            <p>Business Pro · San Francisco, CA</p>
          </div>
        </div>

        <div className="drawer-accordion">
          <button type="button" className="drawer-row" onClick={() => toggleSection('profile')}>
            <span className="drawer-row-icon">
              <UserIcon />
            </span>
            <span className="drawer-row-text">
              <strong>Profile</strong>
              <span>View &amp; edit your account</span>
            </span>
            <Chevron open={openSection === 'profile'} />
          </button>
          {openSection === 'profile' && (
            <div className="drawer-row-content">
              <p className="drawer-hint">Editing your profile isn't available in this demo yet.</p>
            </div>
          )}

          <button type="button" className="drawer-row" onClick={() => toggleSection('settings')}>
            <span className="drawer-row-icon">
              <SettingsIcon />
            </span>
            <span className="drawer-row-text">
              <strong>Settings</strong>
              <span>App &amp; notification settings</span>
            </span>
            <Chevron open={openSection === 'settings'} />
          </button>
          {openSection === 'settings' && (
            <div className="drawer-row-content">
              <ToggleRow label="Push Notifications" checked={pushNotifications} onChange={setPushNotifications} />
              <ToggleRow
                label="Order Confirmation Emails"
                checked={orderConfirmationEmails}
                onChange={setOrderConfirmationEmails}
              />
              <ToggleRow label="Delivery SMS Alerts" checked={deliverySmsAlerts} onChange={setDeliverySmsAlerts} />
              <ToggleRow
                label="Weekly Inventory Report"
                checked={weeklyInventoryReport}
                onChange={setWeeklyInventoryReport}
              />
              <ToggleRow label="Dark Mode" checked={darkMode} onChange={setDarkMode} />
            </div>
          )}

          <button type="button" className="drawer-row" onClick={() => toggleSection('subscription')}>
            <span className="drawer-row-icon">
              <CardIcon />
            </span>
            <span className="drawer-row-text">
              <strong>Manage Subscription</strong>
              <span>Plan, billing &amp; invoices</span>
            </span>
            <Chevron open={openSection === 'subscription'} />
          </button>
          {openSection === 'subscription' && (
            <div className="drawer-row-content">
              <div className="plan-card">
                <span className="plan-card-eyebrow">Current Plan</span>
                <strong className="plan-card-name">Business Pro</strong>
                <span className="plan-card-price">$29.99 / month · Renews Aug 14</span>
              </div>
              <ul className="plan-features">
                <li>
                  Unlimited Orders <span>✓</span>
                </li>
                <li>
                  AI Agent Access <span>✓</span>
                </li>
                <li>
                  Priority Delivery <span>✓</span>
                </li>
                <li>
                  Dedicated Support <span>✓</span>
                </li>
              </ul>
              <button type="button" className="drawer-cta-button">
                Upgrade Plan
              </button>
            </div>
          )}

          <button type="button" className="drawer-row" onClick={() => toggleSection('preferences')}>
            <span className="drawer-row-icon">
              <SlidersIcon />
            </span>
            <span className="drawer-row-text">
              <strong>Update Preferences</strong>
              <span>Orders, delivery &amp; display</span>
            </span>
            <Chevron open={openSection === 'preferences'} />
          </button>
          {openSection === 'preferences' && (
            <div className="drawer-row-content">
              <PreferenceRow
                label="Default Supplier"
                value={defaultSupplier}
                options={['Lowest Price', 'Highest Rated', 'Closest']}
                onChange={setDefaultSupplier}
              />
              <PreferenceRow
                label="Delivery Window"
                value={deliveryWindow}
                options={['Morning (7-11 AM)', 'Afternoon (12-4 PM)', 'Evening (5-8 PM)']}
                onChange={setDeliveryWindow}
              />
              <PreferenceRow label="Auto-Reorder" value={autoReorder} options={['Off', 'On']} onChange={setAutoReorder} />
              <PreferenceRow
                label="Currency"
                value={currency}
                options={['USD ($)', 'EUR (€)', 'GBP (£)']}
                onChange={setCurrency}
              />
              <PreferenceRow
                label="Language"
                value={language}
                options={['English', 'Spanish', 'French']}
                onChange={setLanguage}
              />
              <PreferenceRow
                label="Order Threshold Alert"
                value={orderThresholdAlert}
                options={['5 units', '10 units', '20 units']}
                onChange={setOrderThresholdAlert}
              />
              <button type="button" className="drawer-cta-button">
                Save Preferences
              </button>
            </div>
          )}
        </div>

        <div className="drawer-accounts">
          <span className="drawer-accounts-label">Accounts</span>
          <div className="drawer-accounts-buttons">
            <button type="button">Log In</button>
            <button type="button">Sign Up</button>
          </div>
        </div>

        <p className="drawer-footer">SAHARA v1.0 · Business Pro</p>
      </div>
    </div>
  )
}
