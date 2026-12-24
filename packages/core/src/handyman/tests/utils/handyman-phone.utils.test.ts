import { describe, expect, it } from "vitest";

import { formatPhoneNumber } from "@turnover/core/handyman/utils/handyman-phone.utils";

describe("formatPhoneNumber", () => {
  it("groups a stored Romanian mobile number the way it is read out", () => {
    expect(formatPhoneNumber("+40722123456")).toBe("+40 722 123 456");
  });
});
