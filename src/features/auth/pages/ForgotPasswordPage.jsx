import { useState } from "react";
import AuthLayout from "../components/AuthLayout";
import TextField from "../components/TextField";
import Alert from "../components/Alert";
import SubmitButton from "../components/SubmitButton";
import { authApi } from "../api/authApi";
import { useFormFields } from "../hooks/useFormFields";
import { validateForgot, hasErrors } from "../utils/validators";
import { parseApiError } from "../utils/errors";
import { focusFirstError } from "../utils/focusFirstError";
import { S } from "../utils/strings";

export default function ForgotPasswordPage() {
  const { values, setErrors, bind } = useFormFields({ email: "" });
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState("");
  const [sent, setSent] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setFormError(""); setSent(false);
    const v = validateForgot(values);
    setErrors(v);
    if (hasErrors(v)) return focusFirstError(v, ["email"]);
    setBusy(true);
    try {
      await authApi.forgotPassword({ email: values.email.trim() });
      setSent(true);
    } catch (err) {
      const parsed = parseApiError(err);
      // Unknown email (404) looks like success so we never reveal who is registered.
      if (parsed.status === 404) setSent(true);
      else setFormError(parsed.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthLayout title={S.forgot.title} subtitle={S.forgot.subtitle} panelTitle={S.forgot.panelTitle} panelText={S.forgot.panelText} align="left" back>
      <Alert>{formError}</Alert>
      <form onSubmit={onSubmit} noValidate>
        <TextField {...bind("email")} label={S.fields.email} type="email" icon="mail" autoComplete="email" inputMode="email" />
        <SubmitButton busy={busy} label={S.forgot.submit} busyLabel={S.forgot.busy} icon="send" />
      </form>
      <Alert kind="info">{sent ? S.forgot.sent : ""}</Alert>
    </AuthLayout>
  );
}
