import Icon from "./Icon";
import { useLanguage } from "../../../i18n/LanguageContext";

export default function Alert({ kind = "error", children }) {
  const { t } = useLanguage();
  if (!children) return null;
  return (
    <div className={`oh-alert oh-alert--${kind}`} role={kind === "error" ? "alert" : "status"}>
      {kind !== "error" && <Icon name="info" size={20} />}
      <span>{typeof children === "string" ? t(children) : children}</span>
    </div>
  );
}
