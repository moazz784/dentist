import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import TextField from "../components/TextField";
import Alert from "../components/Alert";
import SubmitButton from "../components/SubmitButton";
import { useAuth } from "../hooks/useAuth";
import { useFormFields } from "../hooks/useFormFields";
import { validateRegister, hasErrors } from "../utils/validators";
import { parseApiError } from "../utils/errors";
import { ROLES, getHomeForRole } from "../utils/roles";
import { focusFirstError } from "../utils/focusFirstError";
import { S } from "../utils/strings";
import { useLanguage } from "../../../i18n/LanguageContext";

export default function RegisterPage() {
  const { register } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { values, errors, setErrors, bind } = useFormFields({ fullName: "", email: "", password: "", confirmPassword: "" });
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState("");

  async function onSubmit(e) {
    e.preventDefault();
    setFormError("");
    const v = validateRegister(values);
    setErrors(v);
    if (hasErrors(v)) return focusFirstError(v, ["fullName", "email", "password", "confirmPassword"]);
    setBusy(true);
    try {
      const { user, pending } = await register({
        role: ROLES.USER, fullName: values.fullName.trim(), email: values.email.trim(), password: values.password,
      });
      if (user) return navigate(getHomeForRole(user.role), { replace: true });
      navigate("/login", { replace: true, state: { notice: pending ? S.register.createdPending : S.register.created } });
    } catch (err) {
      const parsed = parseApiError(err);
      setFormError(parsed.message);
      setErrors(parsed.fieldErrors);
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthLayout title={S.register.title} subtitle={S.register.subtitle} panelTitle={S.register.panelTitle} panelText={S.register.panelText} ring>
      <Alert>{formError}</Alert>
      <form onSubmit={onSubmit} noValidate>
        <TextField {...bind("fullName")} label={S.fields.fullName} icon="user" autoComplete="name" />
        <TextField {...bind("email")} label={S.fields.email} type="email" icon="mail" autoComplete="email" inputMode="email" />
        <TextField {...bind("password")} label={S.fields.password} type="password" icon="lock" autoComplete="new-password" hint={S.hints.password} />
        <TextField {...bind("confirmPassword")} label={S.fields.confirmPassword} type="password" icon="lock" autoComplete="new-password" />
        <SubmitButton busy={busy} label={S.register.submit} busyLabel={S.register.busy} arrow />
      </form>
      <p className="oh-switch">{t(S.register.haveAccount)} <Link to="/login">{t(S.register.signIn)}</Link></p>
    </AuthLayout>
  );
}
