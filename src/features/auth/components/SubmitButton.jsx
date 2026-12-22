import Icon from "./Icon";
import { useLanguage } from "../../../i18n/LanguageContext";

export default function SubmitButton({ busy, label, busyLabel, arrow = false, icon }) {
  const { t } = useLanguage();
  return (
    <button type="submit" className="oh-button" disabled={busy} aria-busy={busy}>
      {busy ? <span className="oh-spinner" aria-hidden="true" /> : icon && <Icon name={icon} size={18} />}
      {t(busy ? busyLabel : label)}
      {arrow && !busy && <Icon name="arrow" size={18} className="oh-directional-icon" />}
    </button>
  );
}
