"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { INQUIRY_PHOTO_COUNT, INQUIRY_PHOTO_FIELD, INQUIRY_PHOTO_INPUT_BYTES } from "../lib/inquiry-photo-limits";

const copy = {
  en: {
    title: "Reference photos",
    hint: "You can select up to 6 photos from your phone. JPG, PNG and WebP work best. Your photos will be shared with the atelier.",
    preparing: "Preparing photos…",
    limit: "You can attach up to 6 photos. Remove a photo to add another.",
    invalid: "Some photos could not be read. Try saving them as JPG or PNG and selecting them again.",
    remove: "Remove photo"
  },
  th: {
    title: "แนบรูปแหวนตัวอย่าง",
    hint: "เลือกรูปจากมือถือได้สูงสุด 6 รูป แนะนำ JPG, PNG หรือ WebP รูปจะส่งให้ทีมช่างพร้อมรายละเอียดแหวน",
    preparing: "กำลังเตรียมรูป…",
    limit: "แนบรูปได้สูงสุด 6 รูป ลบรูปเดิมหนึ่งรูปก่อนเพิ่มรูปใหม่",
    invalid: "เปิดบางรูปไม่ได้ ลองบันทึกเป็น JPG หรือ PNG แล้วเลือกใหม่",
    remove: "ลบรูป"
  }
};

async function preparePhoto(file) {
  const originalUrl = URL.createObjectURL(file);
  try {
    const image = new window.Image();
    image.src = originalUrl;
    await image.decode();
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d", { alpha: false });
    if (!context || !image.naturalWidth || !image.naturalHeight) throw new Error("Cannot read photo");

    for (const maxSide of [1600, 1280, 960]) {
      const scale = Math.min(1, maxSide / Math.max(image.naturalWidth, image.naturalHeight));
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.82));
      if (blob?.type === "image/jpeg" && blob.size <= INQUIRY_PHOTO_INPUT_BYTES) {
        return { name: file.name, blob };
      }
    }
    throw new Error("Cannot resize photo");
  } finally {
    URL.revokeObjectURL(originalUrl);
  }
}

function PhotoPreview({ photo, disabled, removeLabel, onRemove }) {
  const [url, setUrl] = useState("");
  useEffect(() => {
    const preview = URL.createObjectURL(photo.blob);
    setUrl(preview);
    return () => URL.revokeObjectURL(preview);
  }, [photo]);

  return (
    <li className="inquiry-photo-preview">
      {url && <Image src={url} alt="" width={64} height={64} unoptimized />}
      <span>{photo.name}</span>
      <button type="button" disabled={disabled} onClick={onRemove} aria-label={removeLabel + " " + photo.name}>
        {removeLabel}
      </button>
    </li>
  );
}

export default function InquiryReferencePhotos({ locale, photos, onChange, preparing, onPreparing, disabled }) {
  const c = copy[locale === "th" ? "th" : "en"];
  const [error, setError] = useState("");
  const nextId = useRef(1);
  const active = useRef(false);

  async function selectPhotos(event) {
    const input = event.currentTarget;
    const selected = Array.from(input.files || []);
    input.value = "";
    if (!selected.length || active.current) return;

    active.current = true;
    onPreparing(true);
    setError("");
    const remaining = INQUIRY_PHOTO_COUNT - photos.length;
    const appended = [];
    let unreadable = false;

    try {
      for (const file of selected.slice(0, remaining)) {
        try {
          const image = await preparePhoto(file);
          appended.push({ ...image, id: nextId.current++ });
        } catch {
          unreadable = true;
        }
      }
      onChange((current) => [...current, ...appended]);
      setError([selected.length > remaining && c.limit, unreadable && c.invalid].filter(Boolean).join(" "));
    } finally {
      active.current = false;
      onPreparing(false);
    }
  }

  return (
    <fieldset className="inquiry-photo-picker">
      <legend>{c.title}</legend>
      <label>
        <span>{c.hint}</span>
        <input
          type="file"
          name={INQUIRY_PHOTO_FIELD}
          accept="image/*"
          multiple
          onChange={selectPhotos}
          disabled={disabled || preparing || photos.length >= INQUIRY_PHOTO_COUNT}
        />
      </label>
      {preparing && <p role="status">{c.preparing}</p>}
      {error && <p role="alert">{error}</p>}
      {photos.length > 0 && (
        <ul>
          {photos.map((photo) => (
            <PhotoPreview key={photo.id} photo={photo} disabled={disabled || preparing} removeLabel={c.remove} onRemove={() => {
              onChange((current) => current.filter((item) => item.id !== photo.id));
              setError("");
            }} />
          ))}
        </ul>
      )}
    </fieldset>
  );
}
