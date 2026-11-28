const MAX_PROFILE_IMAGE_BYTES = 5 * 1024 * 1024;

const IMAGE_SIGNATURES = {
  "image/png": { extension: "png", matches: (bytes: Buffer) => bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) },
  "image/jpeg": { extension: "jpg", matches: (bytes: Buffer) => bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff },
  "image/webp": { extension: "webp", matches: (bytes: Buffer) => bytes.length >= 12 && bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP" },
} as const;

export function decodeProfileImageDataUri(imageData: string) {
  const match = imageData.match(/^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/]+={0,2})$/);
  if (!match) throw new Error("Please upload a PNG, JPEG, or WebP image.");

  const [, declaredType, encoded] = match;
  const bytes = Buffer.from(encoded, "base64");
  if (!bytes.length || bytes.toString("base64") !== encoded) {
    throw new Error("The uploaded image data is invalid.");
  }
  if (bytes.length > MAX_PROFILE_IMAGE_BYTES) {
    throw new Error("Profile pictures must be 5 MB or smaller.");
  }

  const imageType = Object.entries(IMAGE_SIGNATURES).find(([, signature]) => signature.matches(bytes));
  if (!imageType || imageType[0] !== declaredType) {
    throw new Error("The uploaded file does not match its declared image type.");
  }

  return {
    bytes,
    contentType: declaredType,
    extension: IMAGE_SIGNATURES[declaredType as keyof typeof IMAGE_SIGNATURES].extension,
  };
}
