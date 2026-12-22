import { S } from "./strings";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const isValidEmail = (v) => EMAIL_RE.test(String(v ?? "").trim());
export const isValidPassword = (v) =>
  typeof v === "string" && v.length >= 8 && /[A-Za-z]/.test(v) && /\d/.test(v);

export const hasErrors = (errors) => Object.values(errors).some(Boolean);

const required = (value, label) =>
  String(value ?? "").trim() ? "" : S.validation.required(label);

export function validateLogin({ email, password }) {
  return {
    email: required(email, S.fields.email) || (isValidEmail(email) ? "" : S.validation.email),
    password: required(password, S.fields.password),
  };
}

export function validateRegister(v) {
  return {
    fullName: required(v.fullName, S.fields.fullName) ||
      (v.fullName.trim().length >= 3 ? "" : S.validation.fullName),
    email: required(v.email, S.fields.email) || (isValidEmail(v.email) ? "" : S.validation.email),
    password: required(v.password, S.fields.password) ||
      (isValidPassword(v.password) ? "" : S.validation.password),
    confirmPassword: required(v.confirmPassword, S.fields.confirmPassword) ||
      (v.confirmPassword === v.password ? "" : S.validation.passwordMatch),
  };
}

export function validateForgot({ email }) {
  return {
    email: required(email, S.fields.email) || (isValidEmail(email) ? "" : S.validation.email),
  };
}

export function validateReset({ password, confirmPassword }) {
  return {
    password: required(password, S.fields.newPassword) ||
      (isValidPassword(password) ? "" : S.validation.password),
    confirmPassword: required(confirmPassword, S.fields.confirmPassword) ||
      (confirmPassword === password ? "" : S.validation.passwordMatch),
  };
}
