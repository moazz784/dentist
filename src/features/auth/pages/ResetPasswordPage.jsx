import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import TextField from "../components/TextField";
import Alert from "../components/Alert";
import SubmitButton from "../components/SubmitButton";
import { authApi } from "../api/authApi";
import { useFormFields } from "../hooks/useFormFields";
import { validateReset, hasErrors } from "../utils/validators";
import { parseApiError } from "../utils/errors";
import { focusFirstError } from "../utils/focusFirstError";
import { S } from "../utils/strings";
import { useLanguage } from "../../../i18n/LanguageContext";

export default function ResetPasswordPage() {
  const { t } = useLanguage();
  const [params] = useSearchParams();
  const token = params.get("token");
  const navigate = useNavigate();
  const { values, setErrors, bind } = useFormFields({ password: "", confirmPassword: "" });
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState("");
  const [linkDead, setLinkDead] = useState(!token);

  async function onSubmit(e) {
    e.preventDefault();
    setFormError("");
    const v = validateReset(values);
    setErrors(v);
    if (hasErrors(v)) return focusFirstError(v, ["password", "confirmPassword"]);

    setBusy(true);
    try {
      await authApi.resetPassword({ token, password: values.password });
      navigate("/login", { replace: true, state: { notice: S.reset.done } });
    } catch (err) {
      const parsed = parseApiError(err);
      if (parsed.code === "TOKEN_INVALID" || parsed.code === "TOKEN_EXPIRED") setLinkDead(true);
      setFormError(parsed.message);
      setErrors(parsed.fieldErrors);
    } finally {
      setBusy(false);
    }
  }

  if (linkDead) {
    return (
      <AuthLayout title={S.reset.title} panelTitle={S.reset.panelTitle} panelText={S.reset.panelText}>
        <Alert>{formError || S.reset.missingToken}</Alert>
        <p className="oh-switch"><Link to="/forgot-password">{t(S.reset.requestNew)}</Link></p>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title={S.reset.title} subtitle={S.reset.subtitle} panelTitle={S.reset.panelTitle} panelText={S.reset.panelText}>
      <Alert>{formError}</Alert>
      <form onSubmit={onSubmit} noValidate>
        <TextField {...bind("password")} label={S.fields.newPassword} type="password" icon="lock" autoComplete="new-password" />
        <TextField {...bind("confirmPassword")} label={S.fields.confirmPassword} type="password" icon="lock" autoComplete="new-password" />
        <SubmitButton busy={busy} label={S.reset.submit} busyLabel={S.reset.busy} arrow />
      </form>
    </AuthLayout>
  );
}
