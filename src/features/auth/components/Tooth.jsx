import Icon from "./Icon";
import { useLanguage } from "../../../i18n/LanguageContext";

const D = "M50 8C38 2 22 4 16 18c-6 14 0 28 4 42 4 14 2 40 10 52 5 7 11 0 13-12 2-12 4-20 7-20s5 8 7 20c2 12 8 19 13 12 8-12 6-38 10-52 4-14 10-28 4-42C78 4 62 2 50 8z";

export function Tooth({ className }) {
  return (
    <svg className={className} viewBox="0 0 100 120" aria-hidden="true" focusable="false">
      <path d={D} />
    </svg>
  );
}

const Float = ({ cls, icon, title, text }) => {
  const { t } = useLanguage();
  return (
    <div className={`oh-float ${cls}`}>
      <span className="oh-float-ico"><Icon name={icon} size={18} /></span>
      <div><strong>{t(title)}</strong><small>{t(text)}</small></div>
    </div>
  );
};

// Decorative stage: glossy tooth inside an orbit, with floating "product" cards around it.
export function ToothHero({ ring = false }) {
  return (
    <div className={`oh-stage${ring ? " oh-stage--ring" : ""}`} aria-hidden="true">
      <div className="oh-glow" />
      <svg viewBox="0 0 400 400" focusable="false">
        <defs>
          <linearGradient id="oh-body" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="0.55" stopColor="#dcecf4" />
            <stop offset="1" stopColor="#a5c8de" />
          </linearGradient>
          <linearGradient id="oh-shade" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#7fb0cf" stopOpacity="0" />
            <stop offset="0.6" stopColor="#7fb0cf" stopOpacity="0.08" />
            <stop offset="1" stopColor="#5f95b8" stopOpacity="0.5" />
          </linearGradient>
          <filter id="oh-blur"><feGaussianBlur stdDeviation="7" /></filter>
        </defs>
        <ellipse cx="200" cy="384" rx="118" ry="11" fill="#031a38" opacity="0.5" filter="url(#oh-blur)" />
        <g transform="rotate(-18 200 205)" fill="none">
          <ellipse cx="200" cy="205" rx="188" ry="58" stroke="#7ff0ff" strokeOpacity="0.5" strokeWidth="1.6" />
          <ellipse cx="200" cy="205" rx="150" ry="42" stroke="#ffffff" strokeOpacity="0.22" strokeWidth="1.2" strokeDasharray="3 7" />
          <circle cx="388" cy="205" r="6" fill="#7ff0ff" />
          <circle cx="12" cy="205" r="4" fill="#ffffff" fillOpacity="0.8" />
        </g>
        <g transform="translate(60 34) scale(2.8)">
          <path d={D} fill="url(#oh-body)" stroke="#ffffff" strokeWidth="1.2" strokeLinejoin="round" />
          <path d={D} fill="url(#oh-shade)" />
          <path d="M27 22C20 34 22 48 26 62" fill="none" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" opacity="0.9" />
          <path d="M34 78C33 90 33 100 35 108" fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" opacity="0.6" />
        </g>
        <g transform="rotate(-18 200 205)" fill="none">
          <path d="M12 205A188 58 0 0 0 388 205" stroke="#7ff0ff" strokeOpacity="0.85" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      </svg>
      <Float cls="oh-float--a" icon="chat" title="New consultation" text="Tooth alignment inquiry" />
      <Float cls="oh-float--b" icon="calendar" title="Today, 10:00 AM" text="Braces adjustment" />
      <Float cls="oh-float--c" icon="check" title="Case approved" text="Retainer review" />
    </div>
  );
}
