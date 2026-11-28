import { describe, expect, it } from "vitest";
import { decodeProfileImageDataUri } from "./profileImage";

describe("profile image upload validation", () => {
  it("accepts a supported file only when its byte signature matches its MIME type", () => {
    const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    expect(decodeProfileImageDataUri(`data:image/png;base64,${png.toString("base64")}`)).toMatchObject({
      contentType: "image/png",
      extension: "png",
    });
    expect(() => decodeProfileImageDataUri(`data:image/jpeg;base64,${png.toString("base64")}`)).toThrow(/does not match/);
  });

  it("rejects malformed, unsupported, or oversized image data", () => {
    expect(() => decodeProfileImageDataUri("data:image/svg+xml;base64,PHN2Zz4=")).toThrow(/PNG, JPEG, or WebP/);
    expect(() => decodeProfileImageDataUri("data:image/png;base64,not base64")).toThrow(/PNG, JPEG, or WebP/);

    const oversizedPng = Buffer.concat([
      Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
      Buffer.alloc(5 * 1024 * 1024),
    ]);
    expect(() => decodeProfileImageDataUri(`data:image/png;base64,${oversizedPng.toString("base64")}`)).toThrow(/5 MB/);
  });
});
