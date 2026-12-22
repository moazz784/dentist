import { useState } from "react";
import Icon from "./Icon";
import { useLanguage } from "../../../i18n/LanguageContext";

// The label is read by screen readers; sighted users see the placeholder (as in the design).
export default function TextField({ id, label, error, hint, type = "text", icon, ...inputProps }) {
  const { t } = useLanguage();
  const [show, setShow] = useState(false);
  const isPassword = type === "password";
  const describedBy = [error && `${id}-error`, hint && !error && `${id}-hint`].filter(Boolean).join(" ") || undefined;
  return (
    <div className={`oh-field${error ? " oh-field--error" : ""}`}>
      <label htmlFor={id} className="oh-visually-hidden">{t(label)}</label>
      <div className="oh-input-wrap">
        {icon && <Icon name={icon} className="oh-input-icon" />}
        <input id={id} type={isPassword && show ? "text" : type} placeholder={t(label)}
          aria-invalid={error ? "true" : undefined} aria-describedby={describedBy} {...inputProps} />
        {isPassword && (
          <button type="button" className="oh-toggle" onClick={() => setShow((s) => !s)}
            aria-pressed={show} aria-label={t(show ? "Hide password" : "Show password")}>
            <Icon name={show ? "eye" : "eyeOff"} />
          </button>
        )}
      </div>
      {hint && !error && <p id={`${id}-hint`} className="oh-hint">{t(hint)}</p>}
      {error && <p id={`${id}-error`} className="oh-error-text">{t(error)}</p>}
    </div>
  );
}
