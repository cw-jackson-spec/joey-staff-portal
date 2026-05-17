import { Calendar, Info } from 'lucide-react'

const CALENDAR_ID = 'joeysmallerztarp@gmail.com'

const COLOR_LEGEND = [
  { color: '#22c55e', label: 'BCSO LEO', desc: 'Partnered Server' },
  { color: '#3b82f6', label: 'LSPD LEO', desc: 'Ambassador Server' },
  { color: '#ef4444', label: 'Joey Cassanova Crim', desc: 'Partnered Server' },
  { color: '#ec4899', label: 'Josie Crim', desc: 'Partnered Server' },
  { color: '#6b7280', label: 'Outbreak Server', desc: 'Graphite Events' },
]

export default function CalendarPage() {
  const src = `https://calendar.google.com/calendar/embed?src=${encodeURIComponent(CALENDAR_ID)}&ctz=America%2FChicago&showTitle=0&showNav=1&showDate=1&showPrint=0&showTabs=0&showCalendars=0&bgcolor=%230a0b0f&color=%237c6dfa`

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Stream Calendar</h1>
        <p className="page-subtitle">Upcoming streams, events, and schedule — live from Google Calendar</p>
      </div>

      {/* Color legend */}
      <div className="card card-sm" style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
          <Info size={14} color="var(--text3)" />
          <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text2)' }}>Event Color Key</span>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px 24px' }}>
          {COLOR_LEGEND.map(item => (
            <div key={item.label} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{
                width: 12, height: 12, borderRadius: 3,
                background: item.color, flexShrink: 0
              }} />
              <div>
                <span style={{ fontSize: 13, fontWeight: 600 }}>{item.label}</span>
                <span style={{ fontSize: 12, color: 'var(--text3)', marginLeft: 6 }}>{item.desc}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Calendar embed */}
      <div style={{
        borderRadius: 'var(--radius-lg)', overflow: 'hidden',
        border: '1px solid var(--border)', background: 'var(--bg2)'
      }}>
        <iframe
          src={src}
          style={{ width: '100%', height: '70vh', border: 'none', display: 'block' }}
          title="Stream Calendar"
          loading="lazy"
        />
      </div>

      <div style={{ marginTop: 12, fontSize: 12, color: 'var(--text3)' }}>
        Calendar syncs live. If you need editing access, contact an Administrator.
      </div>
    </div>
  )
}
