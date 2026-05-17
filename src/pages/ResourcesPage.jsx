import { useAuth } from '../hooks/useAuth'
import { hasRole } from '../lib/supabase'
import { ExternalLink, FileText, Users, BookOpen, Video, AlertTriangle, Star, Target } from 'lucide-react'

function ResourceCard({ title, desc, url, icon: Icon, iconBg, comingSoon }) {
  if (comingSoon) {
    return (
      <div className="resource-card" style={{ opacity: 0.55, cursor: 'default' }}>
        <div className="resource-icon" style={{ background: iconBg || 'rgba(124,109,250,0.1)' }}>
          <Icon size={18} color="var(--text2)" />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="resource-name" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {title} <span className="coming-soon">Coming Soon</span>
          </div>
          <div className="resource-desc">{desc}</div>
        </div>
      </div>
    )
  }

  return (
    <a href={url} target="_blank" rel="noopener noreferrer" className="resource-card">
      <div className="resource-icon" style={{ background: iconBg || 'rgba(124,109,250,0.1)' }}>
        <Icon size={18} color="var(--accent)" />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div className="resource-name">{title}</div>
        <div className="resource-desc">{desc}</div>
      </div>
      <ExternalLink size={14} color="var(--text3)" style={{ flexShrink: 0, marginTop: 2 }} />
    </a>
  )
}

export default function ResourcesPage() {
  const { profile } = useAuth()
  const isLead = hasRole(profile?.role, 'lead_moderator')
  const isAdmin = hasRole(profile?.role, 'admin')

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Resources</h1>
        <p className="page-subtitle">All documents, guides, and links for staff</p>
      </div>

      {/* All Mods */}
      <p className="section-title">Moderator Resources</p>
      <div className="grid-2" style={{ marginBottom: 32 }}>
        <ResourceCard
          title="Chain of Command"
          desc="Organizational structure and escalation paths"
          url="https://drive.google.com/file/d/12dr5i-_3vYgU7XpbX0WDt9knw_nVewKu/view"
          icon={Users}
          iconBg="rgba(59,130,246,0.12)"
        />
        <ResourceCard
          title="Twitch Moderation Guide"
          desc="Full guide for moderating Twitch streams"
          url="https://docs.google.com/document/d/1vQlqg6wRheBs4jNHRSjC2cLlmdGUawwD/edit"
          icon={BookOpen}
          iconBg="rgba(168,85,247,0.12)"
        />
        <ResourceCard
          title="Twitch Staff Rules"
          desc="Rules and expectations for Twitch moderators"
          url="https://docs.google.com/document/d/1rI4fz3_HrDCbMBEZjUQ1OXJsKce_Rdkt/edit"
          icon={FileText}
          iconBg="rgba(239,68,68,0.12)"
        />
        <ResourceCard
          title="Discord Staff Rules"
          desc="Rules and expectations for Discord moderators"
          icon={FileText}
          iconBg="rgba(99,102,241,0.12)"
          comingSoon
        />
        <ResourceCard
          title="TikTok Moderation Guide"
          desc="Full guide for moderating TikTok"
          icon={Video}
          iconBg="rgba(236,72,153,0.12)"
          comingSoon
        />
        <ResourceCard
          title="TikTok Staff Rules"
          desc="Rules and expectations for TikTok moderators"
          icon={FileText}
          iconBg="rgba(236,72,153,0.12)"
          comingSoon
        />
        <ResourceCard
          title="New Moderator Onboarding Form"
          desc="Submit a new moderator application or onboarding form"
          url="https://docs.google.com/forms/d/e/1FAIpQLSc6hgC7WI4IQORD1vHBwW0yLHBwgHEJm6a_ZIGcMorxIzEjVg/viewform"
          icon={Users}
          iconBg="rgba(34,197,94,0.12)"
        />
        <ResourceCard
          title="2026 Joey Smallerz Goals"
          desc="Official goals and targets for the year"
          icon={Target}
          iconBg="rgba(245,158,11,0.12)"
          url="#"
        />
      </div>

      {/* Lead Mod+ */}
      {isLead && (
        <>
          <p className="section-title" style={{ color: 'var(--purple)' }}>⭐ Lead Moderator Resources</p>
          <div className="grid-2" style={{ marginBottom: 32 }}>
            <ResourceCard
              title="Lead Mod SOPs & Expectations"
              desc="Standard operating procedures for lead moderators"
              url="https://docs.google.com/document/d/1MWzqqcJToSdNNzjsZ97j9D8QGnc91JdN/edit"
              icon={Star}
              iconBg="rgba(168,85,247,0.12)"
            />
            <ResourceCard
              title="New Moderator Training PowerPoint"
              desc="Training presentation for onboarding new mods"
              url="https://docs.google.com/presentation/d/1-Qz6535YfTeB6FbuSIan0tJF2UCGq7Ta/edit"
              icon={Video}
              iconBg="rgba(59,130,246,0.12)"
            />
            <div className="card" style={{ gridColumn: '1 / -1' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
                <FileText size={16} color="var(--text3)" />
                <span style={{ fontWeight: 600, fontSize: 15 }}>Ticket Handling Templates</span>
                <span className="coming-soon">Building Out</span>
              </div>
              <div className="grid-2">
                {[
                  'New Member Welcome', 'Rule Violation Warning', 'Timeout Notice', 'Ban Notification',
                  'Dispute Resolution', 'Escalation to Admin', 'LOA Acknowledgment', 'Return from LOA',
                  'Positive Feedback', 'General Info Response'
                ].map((t, i) => (
                  <div key={i} style={{
                    padding: '10px 14px', background: 'var(--bg3)',
                    borderRadius: 8, fontSize: 13, color: 'var(--text2)',
                    display: 'flex', alignItems: 'center', gap: 8
                  }}>
                    <span style={{ width: 20, height: 20, borderRadius: 5, background: 'rgba(124,109,250,0.1)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 11, fontWeight: 700, color: 'var(--accent)' }}>{i+1}</span>
                    {t}
                  </div>
                ))}
              </div>
              <p style={{ fontSize: 12, color: 'var(--text3)', marginTop: 12 }}>
                Templates will be added here as they're completed. Contact an admin to add new templates.
              </p>
            </div>
          </div>
        </>
      )}

      {/* Admin+ */}
      {isAdmin && (
        <>
          <p className="section-title" style={{ color: 'var(--amber)' }}>⚡ Admin Resources</p>
          <div className="grid-2">
            <ResourceCard
              title="Administrator SOPs & Expectations"
              desc="Standard operating procedures for administrators"
              url="https://docs.google.com/document/d/1FFKCYGvfbXQ8lgAe7wT1OJp6vnOXPlWI/edit"
              icon={AlertTriangle}
              iconBg="rgba(245,158,11,0.12)"
            />
          </div>
        </>
      )}
    </div>
  )
}
