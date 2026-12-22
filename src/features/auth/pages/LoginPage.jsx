import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import TextField from "../components/TextField";
import Alert from "../components/Alert";
import SubmitButton from "../components/SubmitButton";
import { useAuth } from "../hooks/useAuth";
import { useFormFields } from "../hooks/useFormFields";
import { validateLogin, hasErrors } from "../utils/validators";
import { parseApiError } from "../utils/errors";
import { getHomeForRole } from "../utils/roles";
import { focusFirstError } from "../utils/focusFirstError";
import { S } from "../utils/strings";
import { useLanguage } from "../../../i18n/LanguageContext";

const REMEMBER_KEY = "orthohow.rememberedEmail";
const remembered = () => { try { return localStorage.getItem(REMEMBER_KEY) || ""; } catch { return ""; } };

export default function LoginPage() {
  const { login } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const { values, errors, setErrors, bind } = useFormFields({ email: remembered(), password: "" });
  const [remember, setRemember] = useState(Boolean(remembered()));
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState("");
  const [info, setInfo] = useState(location.state?.notice || "");

  async function onSubmit(e) {
    e.preventDefault();
    setFormError(""); setInfo("");
    const v = validateLogin(values);
    setErrors(v);
    if (hasErrors(v)) return focusFirstError(v, ["email", "password"]);
    setBusy(true);
    try {
      const email = values.email.trim();
      const user = await login({ email, password: values.password });
      try { remember ? localStorage.setItem(REMEMBER_KEY, email) : localStorage.removeItem(REMEMBER_KEY); } catch { /* ignore */ }
      navigate(getHomeForRole(user.role), { replace: true });
    } catch (err) {
      const parsed = parseApiError(err);
      setFormError(parsed.message);
      setErrors(parsed.fieldErrors);
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthLayout title={S.login.title} subtitle={S.login.subtitle} panelTitle={S.login.panelTitle} panelText={S.login.panelText}>
      <Alert kind="info">{info}</Alert>
      <Alert>{formError}</Alert>
      <form onSubmit={onSubmit} noValidate>
        <TextField {...bind("email")} label={S.fields.email} type="email" icon="mail" autoComplete="email" inputMode="email" />
        <TextField {...bind("password")} label={S.fields.password} type="password" icon="lock" autoComplete="current-password" />
        <div className="oh-between">
          <label className="oh-check-inline"><input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} /> {t(S.login.remember)}</label>
          <Link to="/forgot-password">{t(S.login.forgot)}</Link>
        </div>
        <SubmitButton busy={busy} label={S.login.submit} busyLabel={S.login.busy} arrow />
      </form>
      <p className="oh-or"><span>{t("or")}</span></p>
      <button type="button" className="oh-google" onClick={() => setInfo(S.login.googleSoon)}>
        <span className="oh-g" aria-hidden="true">G</span> {t(S.login.google)}
      </button>
      <p className="oh-switch">{t(S.login.noAccount)} <Link to="/register">{t(S.login.register)}</Link></p>
    </AuthLayout>
  );
}
