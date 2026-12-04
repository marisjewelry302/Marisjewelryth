import { createHash } from "node:crypto";
import sharp from "sharp";
import { INQUIRY_PHOTO_COUNT, INQUIRY_PHOTO_INPUT_BYTES, INQUIRY_PHOTO_STORED_BYTES } from "./inquiry-photo-limits.js";

export const INQUIRY_PHOTO_BUCKET = "inquiry-reference-photos";

export class InquiryPhotoError extends Error {
  constructor(code) {
    super(code);
    this.code = code;
  }
}

export function inquiryPhotoName(index) {
  return "ring-reference-" + index + ".jpg";
}

export function inquiryPhotoPath(inquiryId, index) {
  return inquiryId + "/" + inquiryPhotoName(index);
}

export async function prepareInquiryPhotos(files) {
  if (files.length > INQUIRY_PHOTO_COUNT) {
    throw new InquiryPhotoError("reference_photos_count");
  }

  const photos = [];
  for (const file of files) {
    if (typeof file?.arrayBuffer !== "function" || file.type !== "image/jpeg" || !file.size) {
      throw new InquiryPhotoError("reference_photos_format");
    }
    if (file.size > INQUIRY_PHOTO_INPUT_BYTES) {
      throw new InquiryPhotoError("reference_photos_size");
    }

    let bytes;
    try {
      const image = sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 5_000_000 });
      if ((await image.metadata()).format !== "jpeg") {
        throw new InquiryPhotoError("reference_photos_format");
      }
      bytes = await image.rotate().resize(1600, 1600, { fit: "inside", withoutEnlargement: true })
        .jpeg({ quality: 83, mozjpeg: true }).toBuffer();
    } catch {
      throw new InquiryPhotoError("reference_photos_format");
    }
    if (bytes.length > INQUIRY_PHOTO_STORED_BYTES) {
      throw new InquiryPhotoError("reference_photos_size");
    }

    photos.push({ bytes, digest: createHash("sha256").update(bytes).digest("hex") });
  }
  return photos;
}

export async function ensureInquiryPhotoBucket(supabase) {
  const { storage } = supabase;
  const lookup = await storage.getBucket(INQUIRY_PHOTO_BUCKET);
  if (lookup.data?.public === false) return;

  if (String(lookup.error?.statusCode || lookup.error?.status) === "404") {
    const result = await storage.createBucket(INQUIRY_PHOTO_BUCKET, {
      public: false,
      allowedMimeTypes: ["image/jpeg"],
      fileSizeLimit: INQUIRY_PHOTO_STORED_BYTES
    });
    if (!result.error) return;
    // A concurrent submission may have already created the same bucket.
    const after = await storage.getBucket(INQUIRY_PHOTO_BUCKET);
    if (after.data?.public === false) return;
  }

  throw new InquiryPhotoError("reference_photos_upload_failed");
}

export async function removeInquiryPhotos(supabase, inquiryId, count) {
  try {
    const paths = Array.from({ length: count }, (_, index) => inquiryPhotoPath(inquiryId, index + 1));
    const { error } = await supabase.storage.from(INQUIRY_PHOTO_BUCKET).remove(paths);
    if (error) console.error("Could not remove unsaved inquiry photos", error);
  } catch (error) {
    console.error("Could not remove unsaved inquiry photos", error);
  }
}

export async function saveInquiryPhotos(supabase, inquiryId, photos) {
  await ensureInquiryPhotoBucket(supabase);
  const bucket = supabase.storage.from(INQUIRY_PHOTO_BUCKET);
  try {
    for (const [index, photo] of photos.entries()) {
      const { error } = await bucket.upload(inquiryPhotoPath(inquiryId, index + 1), photo.bytes, {
        contentType: "image/jpeg",
        cacheControl: "0",
        upsert: false
      });
      if (error) throw error;
    }
  } catch (error) {
    console.error("Inquiry photo storage failed", error);
    await removeInquiryPhotos(supabase, inquiryId, photos.length);
    throw new InquiryPhotoError("reference_photos_upload_failed");
  }
}

export function inquiryPhotoCount(metadata) {
  const count = metadata?.referencePhotoCount;
  return Number.isInteger(count) && count >= 1 && count <= INQUIRY_PHOTO_COUNT ? count : 0;
}
