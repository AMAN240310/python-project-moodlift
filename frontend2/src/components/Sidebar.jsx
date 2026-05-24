import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

// --- Custom SVG Icons matching the image ---
const LogoIcon = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Sunburst logo in lime green */}
    <circle cx="12" cy="12" r="4" fill="transparent" stroke="#a3e635" strokeWidth="2.5"/>
    <path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.93 4.93l2.12 2.12M16.95 16.95l2.12 2.12M4.93 19.07l2.12-2.12M16.95 7.05l2.12-2.12M8.5 4.5l1.5 2.5M15.5 4.5l-1.5 2.5M8.5 19.5l1.5-2.5M15.5 19.5l-1.5-2.5M4.5 8.5l2.5 1.5M4.5 15.5l2.5-1.5M19.5 8.5l-2.5 1.5M19.5 15.5l-2.5-1.5" stroke="#a3e635" strokeWidth="2" strokeLinecap="round"/>
  </svg>
);

const BoltIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon>
    <line x1="4" y1="10" x2="8" y2="10" opacity="0.5"></line>
    <line x1="2" y1="14" x2="5" y2="14" opacity="0.5"></line>
  </svg>
);

const TasksIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="8" y="8" width="12" height="12" rx="2"></rect>
    <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"></path>
    <polyline points="12 14 14 16 18 12"></polyline>
  </svg>
);

const PieIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21.21 15.89A10 10 0 1 1 8 2.83"></path>
    <path d="M22 12A10 10 0 0 0 12 2v10z"></path>
  </svg>
);

const SettingsIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"></path>
    <circle cx="12" cy="12" r="3"></circle>
  </svg>
);

const ChatIcon = ({ hasNotification }) => (
  <div style={{ position: 'relative', display: 'flex' }}>
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
    </svg>
    {hasNotification && (
      <div style={{
        position: 'absolute', top: -4, right: -4, width: 10, height: 10,
        background: '#a3e635', borderRadius: '50%', border: '2.5px solid #141414'
      }} />
    )}
  </div>
);

// --- Your Core App Routes mapped to the new UI ---
const TOP_NAV = [
  { path: '/app/emotion', icon: BoltIcon, label: 'Emotion Detect' },
  { path: '/app/interview', icon: TasksIcon, label: 'AI Interview' },
  { path: '/app/history', icon: PieIcon, label: 'History' },
];

const MID_NAV = [
  { path: '/app/settings', icon: SettingsIcon, label: 'Settings' },
];

const BOTTOM_NAV = [
  { path: '/app/chat', icon: ChatIcon, label: 'AI Chat', badge: true },
];

// --- Subcomponent for Hoverable Nav Items with Tooltips ---
function NavItem({ item, active, onClick }) {
  const [hovered, setHovered] = useState(false);
  const Icon = item.icon;
  
  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        ...S.navItem,
        background: active || hovered ? '#2a2a2e' : 'transparent',
        color: active || hovered ? '#ffffff' : '#9ca3af',
      }}
    >
      <Icon hasNotification={item.badge} />
      
      {/* Tooltip Popup */}
      {hovered && (
        <div style={S.tooltip}>
          {item.label}
        </div>
      )}
    </div>
  );
}

export default function Sidebar() {
  const nav = useNavigate();
  const { pathname } = useLocation();

  return (
    <aside style={S.sidebar}>
      
      {/* --- Header / Logo --- */}
      <div style={S.logoWrap}>
        <LogoIcon />
      </div>

      {/* --- Top Navigation Group --- */}
      <nav style={S.navGroup}>
        {TOP_NAV.map((item) => (
          <NavItem 
            key={item.path} 
            item={item} 
            active={pathname === item.path} 
            onClick={() => nav(item.path)} 
          />
        ))}
      </nav>

      <div style={S.divider} />

      {/* --- Middle Navigation Group --- */}
      <nav style={S.navGroup}>
        {MID_NAV.map((item) => (
          <NavItem 
            key={item.path} 
            item={item} 
            active={pathname === item.path} 
            onClick={() => nav(item.path)} 
          />
        ))}
      </nav>

      <div style={{ flex: 1 }} />

      {/* --- Bottom Section --- */}
      <div style={S.bottomGroup}>
        {BOTTOM_NAV.map((item) => (
          <NavItem 
            key={item.path} 
            item={item} 
            active={pathname === item.path} 
            onClick={() => nav(item.path)} 
          />
        ))}
        
        {/* User Avatar */}
        <div style={S.avatarWrap}>
          <img 
            src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=64&h=64" 
            alt="User profile" 
            style={S.avatarImg}
          />
        </div>
      </div>

    </aside>
  );
}

const S = {
  sidebar: {
    height: '100%',
    width: '72px',
    background: '#141414',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    flexShrink: 0,
    borderRight: '1px solid #262626',
    zIndex: 50,
    padding: '24px 0',
  },
  logoWrap: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: '32px',
    cursor: 'pointer',
  },
  navGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    width: '100%',
    alignItems: 'center',
  },
  navItem: {
    width: '44px',
    height: '44px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '12px',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    position: 'relative',
  },
  tooltip: {
    position: 'absolute',
    left: '56px',
    background: '#222222',
    color: '#ffffff',
    padding: '6px 12px',
    borderRadius: '8px',
    fontSize: '13px',
    fontWeight: '500',
    whiteSpace: 'nowrap',
    boxShadow: '0 4px 12px rgba(0,0,0,0.4)',
    pointerEvents: 'none',
    zIndex: 100,
  },
  divider: {
    width: '32px',
    height: '1px',
    background: '#333333',
    margin: '16px 0',
  },
  bottomGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '24px',
    width: '100%',
    alignItems: 'center',
  },
  avatarWrap: {
    width: '36px',
    height: '36px',
    borderRadius: '50%',
    border: '2px solid transparent',
    cursor: 'pointer',
    transition: 'border 0.2s ease',
    overflow: 'hidden',
  },
  avatarImg: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  }
};