import { describe, it, expect } from "vitest";
import { validateLogin, validateRegister, validateReset, isValidPassword, hasErrors } from "../utils/validators";
import { parseApiError } from "../utils/errors";
import { getHomeForRole, isKnownRole } from "../utils/roles";

const goodReg = { fullName: "Dr. Mona Hassan", email: "mona@hospital.com", password: "Passw0rd1", confirmPassword: "Passw0rd1" };

describe("validators", () => {
  it("login: empty and malformed email", () => {
    expect(hasErrors(validateLogin({ email: "", password: "" }))).toBe(true);
    expect(validateLogin({ email: "nope", password: "x" }).email).toBeTruthy();
    expect(hasErrors(validateLogin({ email: "a@b.co", password: "x" }))).toBe(false);
  });
  it("password rules", () => {
    expect(isValidPassword("short1")).toBe(false);
    expect(isValidPassword("onlyletters")).toBe(false);
    expect(isValidPassword("12345678")).toBe(false);
    expect(isValidPassword("Passw0rd1")).toBe(true);
  });
  it("register: valid, mismatch, short name", () => {
    expect(hasErrors(validateRegister(goodReg))).toBe(false);
    expect(validateRegister({ ...goodReg, confirmPassword: "x" }).confirmPassword).toBeTruthy();
    expect(validateRegister({ ...goodReg, fullName: "Al" }).fullName).toBeTruthy();
  });
  it("reset: mismatch", () => {
    expect(validateReset({ password: "Passw0rd1", confirmPassword: "Passw0rd2" }).confirmPassword).toBeTruthy();
  });
});

describe("parseApiError", () => {
  it("network + timeout", () => {
    expect(parseApiError({ request: {} }).message).toMatch(/reach the server/);
    expect(parseApiError({ code: "ECONNABORTED" }).message).toMatch(/too long/);
  });
  it("401 / codes / 409 / 429 / 5xx", () => {
    expect(parseApiError({ response: { status: 401, data: {} } }).message).toMatch(/incorrect/);
    expect(parseApiError({ response: { status: 403, data: { code: "ACCOUNT_PENDING" } } }).message).toMatch(/approval/);
    expect(parseApiError({ response: { status: 409, data: {} } }).message).toMatch(/already exists/);
    expect(parseApiError({ response: { status: 429, data: {} } }).message).toMatch(/Too many/);
    expect(parseApiError({ response: { status: 503, data: {} } }).message).toMatch(/our side/);
  });
  it("field errors: object and array shapes", () => {
    const a = parseApiError({ response: { status: 422, data: { errors: { email: ["bad"] } } } });
    const b = parseApiError({ response: { status: 422, data: { errors: [{ field: "licenseNumber", message: "used" }] } } });
    expect(a.fieldErrors.email).toBe("bad");
    expect(b.fieldErrors.licenseNumber).toBe("used");
  });
});

describe("roles", () => {
  it("routes by account type", () => {
    expect(getHomeForRole("user")).toBe("/account");
    expect(isKnownRole("user")).toBe(true);
    expect(getHomeForRole("Doctor")).toBe("/doctor");
    expect(getHomeForRole("consultant")).toBe("/consultant");
    expect(getHomeForRole("admin")).toBeNull();
    expect(isKnownRole(undefined)).toBe(false);
  });
});
