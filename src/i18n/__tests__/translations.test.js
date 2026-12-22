import { describe, expect, it } from "vitest";
import { translate } from "../translations";

describe("translate", () => {
  it("uses Arabic translations and preserves the English source language", () => {
    expect(translate("Dashboard", "ar")).toBe("لوحة التحكم");
    expect(translate("Dashboard", "en")).toBe("Dashboard");
  });

  it("translates landing navigation and calls to action", () => {
    expect(translate("Blogs", "ar")).toBe("المقالات");
    expect(translate("Create your account", "ar")).toBe("أنشئ حسابك");
    expect(translate("Courses are coming soon.", "ar")).toBe("الدورات التعليمية قادمة قريبًا.");
  });

  it("translates validation text with a dynamic field label", () => {
    expect(translate("Email Address is required.", "ar")).toBe("البريد الإلكتروني مطلوب.");
  });

  it("translates file validation messages while retaining the filename", () => {
    expect(translate("scan.gif: unsupported format. Use JPG, PNG, WEBP.", "ar"))
      .toBe("scan.gif: صيغة غير مدعومة. استخدم JPG أو PNG أو WEBP.");
  });
});
