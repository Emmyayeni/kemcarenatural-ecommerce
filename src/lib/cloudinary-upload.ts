import { createHash, randomUUID } from "node:crypto";
import sharp from "sharp";
import { getCurrentUser } from "@/lib/permissions";

const MAX_FILE_SIZE = 8 * 1024 * 1024;
const MAX_IMAGE_PIXELS = 40_000_000;
const MIME_FORMATS: Record<string, string[]> = {
  "image/jpeg": ["jpeg"],
  "image/png": ["png"],
  "image/webp": ["webp"],
  "image/avif": ["heif", "avif"],
};

function createUploadSignature(
  params: Record<string, string>,
  apiSecret: string
) {
  const signedParams = Object.entries(params)
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([key, value]) => `${key}=${value}`)
    .join("&");

  return createHash("sha1")
    .update(`${signedParams}${apiSecret}`)
    .digest("hex");
}

/**
 * Validates, optimizes, and uploads an admin-submitted image to Cloudinary.
 */
export async function handleAdminImageUpload(
  request: Request,
  options: { folder: string; label: string }
) {
  const user = await getCurrentUser();
  if (!user) {
    return Response.json({ error: "Authentication required." }, { status: 401 });
  }
  if (user.role !== "ADMIN") {
    return Response.json({ error: "Admin access required." }, { status: 403 });
  }

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (!cloudName || !apiKey || !apiSecret) {
    return Response.json(
      { error: "Cloudinary upload is not configured on the server." },
      { status: 503 }
    );
  }
  if (!/^[\w-]+$/.test(cloudName)) {
    return Response.json(
      { error: "Cloudinary upload is not configured correctly." },
      { status: 503 }
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return Response.json({ error: "Invalid upload request." }, { status: 400 });
  }

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return Response.json({ error: "Choose an image to upload." }, { status: 400 });
  }
  if (file.size > MAX_FILE_SIZE) {
    return Response.json(
      { error: "Images must be smaller than 8 MB." },
      { status: 413 }
    );
  }

  const expectedFormats = MIME_FORMATS[file.type];
  if (!expectedFormats) {
    return Response.json(
      { error: "Use a JPEG, PNG, WebP, or AVIF image." },
      { status: 415 }
    );
  }

  let optimizedBuffer: Buffer;
  try {
    const source = Buffer.from(await file.arrayBuffer());
    const metadata = await sharp(source, {
      limitInputPixels: MAX_IMAGE_PIXELS,
      animated: false,
    }).metadata();

    if (
      !metadata.width ||
      !metadata.height ||
      !metadata.format ||
      !expectedFormats.includes(metadata.format)
    ) {
      return Response.json(
        { error: "The uploaded file is not a supported image." },
        { status: 415 }
      );
    }

    optimizedBuffer = await sharp(source, {
      limitInputPixels: MAX_IMAGE_PIXELS,
      animated: false,
    })
      .rotate()
      .resize({
        width: 2400,
        height: 2400,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: 82, effort: 5 })
      .toBuffer();
  } catch (error) {
    console.error(`${options.label} image processing failed:`, error);
    return Response.json(
      { error: "The image could not be processed. Try another image." },
      { status: 400 }
    );
  }

  const timestamp = Math.floor(Date.now() / 1000).toString();
  const publicId = randomUUID();
  const signature = createUploadSignature(
    { folder: options.folder, public_id: publicId, timestamp },
    apiSecret
  );
  const uploadForm = new FormData();
  uploadForm.set(
    "file",
    new Blob([Uint8Array.from(optimizedBuffer)], { type: "image/webp" }),
    `${publicId}.webp`
  );
  uploadForm.set("api_key", apiKey);
  uploadForm.set("timestamp", timestamp);
  uploadForm.set("folder", options.folder);
  uploadForm.set("public_id", publicId);
  uploadForm.set("signature", signature);

  try {
    const cloudinaryResponse = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
      {
        method: "POST",
        body: uploadForm,
        signal: AbortSignal.timeout(30_000),
      }
    );
    const cloudinaryResult = (await cloudinaryResponse.json()) as {
      secure_url?: unknown;
      error?: { message?: unknown };
    };

    if (!cloudinaryResponse.ok || typeof cloudinaryResult.secure_url !== "string") {
      const errorMessage =
        typeof cloudinaryResult.error?.message === "string"
          ? cloudinaryResult.error.message.slice(0, 500)
          : "No error message returned";
      console.error(
        `Cloudinary ${options.label} image upload failed:`,
        cloudinaryResponse.status,
        errorMessage
      );
      return Response.json(
        { error: "Cloudinary could not store the image. Please try again." },
        { status: 502 }
      );
    }

    const url = cloudinaryResult.secure_url.replace(
      "/upload/",
      "/upload/f_auto,q_auto/"
    );
    return Response.json({ url });
  } catch (error) {
    console.error(`Cloudinary ${options.label} image request failed:`, error);
    return Response.json(
      { error: "Image storage is temporarily unavailable." },
      { status: 502 }
    );
  }
}
