// Where product photos and turntables are stored. Two backends share one shape:
//
//   Cloudflare R2  when R2_* and NEXT_PUBLIC_MEDIA_BASE_URL are set. One R2
//                  bucket holds everything; the old Supabase bucket name is the
//                  first folder (product-images/products/sr-0084/cover.jpg), so
//                  paths and the rest of this module did not have to change.
//   Supabase       otherwise (and in tests), through the service-role client.
//
// URLs from either backend parse back to { bucket, path }, so rows written
// before the move to R2 are still recognised.

import { AwsClient } from "aws4fetch";

const SUPABASE_PUBLIC_OBJECT = /\/storage\/v1\/object\/public\/([^/]+)\/([^?#]+)/;
const UPLOAD_URL_SECONDS = 15 * 60;

function clean(value) {
  const text = String(value || "").trim();
  return !text || /^replace-with-|^your[_-]/i.test(text) ? "" : text;
}

export function getR2MediaConfig(env = process.env) {
  const config = {
    accountId: clean(env.R2_ACCOUNT_ID),
    accessKeyId: clean(env.R2_ACCESS_KEY_ID),
    secretAccessKey: clean(env.R2_SECRET_ACCESS_KEY),
    bucket: clean(env.R2_BUCKET),
    publicBaseUrl: clean(env.NEXT_PUBLIC_MEDIA_BASE_URL).replace(/\/+$/, "")
  };

  return { ...config, isConfigured: Object.values(config).every(Boolean) };
}

function decodePath(path) {
  try {
    return decodeURIComponent(path);
  } catch {
    return null;
  }
}

// A public media URL -> { bucket, path }, or null for anything else. The ?v=
// cache-buster is not part of the object's path.
export function parseMediaUrl(url, env = process.env) {
  const value = String(url || "");
  const supabase = SUPABASE_PUBLIC_OBJECT.exec(value);

  if (supabase) {
    const path = decodePath(supabase[2]);
    return path ? { bucket: supabase[1], path } : null;
  }

  const base = clean(env.NEXT_PUBLIC_MEDIA_BASE_URL).replace(/\/+$/, "");

  if (base && value.startsWith(`${base}/`)) {
    const match = /^([^/]+)\/([^?#]+)/.exec(value.slice(base.length + 1));
    const path = match && decodePath(match[2]);
    return path ? { bucket: match[1], path } : null;
  }

  return null;
}

function encodeKey(key) {
  return key.split("/").map(encodeURIComponent).join("/");
}

function readXmlTag(xml, tag) {
  return [...xml.matchAll(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`, "g"))].map((match) => match[1]);
}

function unescapeXml(text) {
  return text
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, "\"")
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, "&");
}

function createR2Storage(config) {
  const aws = new AwsClient({
    accessKeyId: config.accessKeyId,
    secretAccessKey: config.secretAccessKey,
    service: "s3",
    region: "auto"
  });
  const endpoint = `https://${config.accountId}.r2.cloudflarestorage.com/${config.bucket}`;
  const keyOf = (bucket, path) => `${bucket}/${path}`;
  const objectUrl = (bucket, path) => `${endpoint}/${encodeKey(keyOf(bucket, path))}`;

  async function listKeys(prefix) {
    const keys = [];
    let token = "";

    do {
      const query = new URLSearchParams({ "list-type": "2", prefix });
      if (token) query.set("continuation-token", token);

      const response = await aws.fetch(`${endpoint}?${query}`);
      const xml = await response.text();

      if (!response.ok) {
        throw new Error(`R2 list ${prefix} failed (${response.status}).`);
      }

      for (const block of readXmlTag(xml, "Contents")) {
        keys.push({ key: unescapeXml(readXmlTag(block, "Key")[0] || ""), size: Number(readXmlTag(block, "Size")[0]) || 0 });
      }

      token = readXmlTag(xml, "IsTruncated")[0] === "true" ? unescapeXml(readXmlTag(xml, "NextContinuationToken")[0] || "") : "";
    } while (token);

    return keys;
  }

  return {
    backend: "r2",

    publicUrl(bucket, path) {
      return `${config.publicBaseUrl}/${encodeKey(keyOf(bucket, path))}`;
    },

    // The browser PUTs the raw file here with its Content-Type.
    async createUploadUrl(bucket, path) {
      const url = new URL(objectUrl(bucket, path));
      url.searchParams.set("X-Amz-Expires", String(UPLOAD_URL_SECONDS));
      const signed = await aws.sign(url.toString(), { method: "PUT", aws: { signQuery: true } });

      return { signedUrl: signed.url, uploadMethod: "r2" };
    },

    async upload(bucket, path, body, { contentType, cacheControl, upsert = true } = {}) {
      const headers = { "Content-Type": contentType || "application/octet-stream" };
      // Seconds, as Supabase takes it.
      if (cacheControl) headers["Cache-Control"] = /^\d+$/.test(String(cacheControl)) ? `public, max-age=${cacheControl}` : cacheControl;
      if (!upsert) headers["If-None-Match"] = "*";

      // aws.fetch() wraps the body in a Request, which Node sends as a chunked
      // stream; R2 rejects that with 411 Length Required. Sign, then send the
      // bytes ourselves so fetch sets Content-Length.
      const bytes = typeof body === "string" ? new TextEncoder().encode(body) : body;
      const signed = await aws.sign(objectUrl(bucket, path), { method: "PUT", headers, body: bytes });
      const response = await fetch(signed.url, { method: "PUT", headers: signed.headers, body: bytes });

      if (response.status === 412) {
        return { error: { message: "The resource already exists", conflict: true } };
      }

      return response.ok ? { error: null } : { error: { message: `R2 upload failed (${response.status}).` } };
    },

    async stat(bucket, path) {
      const response = await aws.fetch(objectUrl(bucket, path), { method: "HEAD" });

      if (response.status === 404) return null;
      if (!response.ok) throw new Error(`R2 could not check ${bucket}/${path} (${response.status}).`);

      return {
        size: Number(response.headers.get("content-length")) || 0,
        contentType: String(response.headers.get("content-type") || "").toLowerCase()
      };
    },

    async remove(bucket, paths) {
      const results = await Promise.all(paths.map((path) => aws.fetch(objectUrl(bucket, path), { method: "DELETE" })));
      const failed = results.some((response) => !response.ok && response.status !== 404);

      return { error: failed ? { message: "Some files could not be removed from R2." } : null };
    },

    async move(bucket, from, to) {
      const copy = await aws.fetch(objectUrl(bucket, to), {
        method: "PUT",
        headers: { "x-amz-copy-source": `/${config.bucket}/${encodeKey(keyOf(bucket, from))}` }
      });

      if (!copy.ok) return { error: { message: `R2 copy failed (${copy.status}).` } };
      return this.remove(bucket, [from]);
    },

    // Every file under bucket/folder, at any depth.
    async listFolder(bucket, folder = "") {
      const prefix = folder ? `${bucket}/${folder.replace(/\/+$/, "")}/` : `${bucket}/`;

      return (await listKeys(prefix)).map(({ key, size }) => ({ bucket, path: key.slice(bucket.length + 1), size }));
    }
  };
}

function createSupabaseStorage(supabase) {
  const from = (bucket) => supabase.storage.from(bucket);

  async function listFolder(bucket, folder = "") {
    const files = [];
    const { data, error } = await from(bucket).list(folder, { limit: 1000 });

    if (error || !Array.isArray(data)) {
      return files;
    }

    for (const entry of data) {
      const path = folder ? `${folder}/${entry.name}` : entry.name;

      if (entry.id) {
        files.push({ bucket, path, size: Number(entry.metadata?.size) || 0 });
      } else {
        files.push(...await listFolder(bucket, path));
      }
    }

    return files;
  }

  return {
    backend: "supabase",

    publicUrl(bucket, path) {
      return from(bucket).getPublicUrl(path).data?.publicUrl || "";
    },

    async createUploadUrl(bucket, path) {
      const { data, error } = await from(bucket).createSignedUploadUrl(path, { upsert: true });

      if (error || !data?.signedUrl) {
        throw new Error(error?.message || "Upload URL could not be created.");
      }

      return { signedUrl: data.signedUrl, uploadMethod: "supabase" };
    },

    async upload(bucket, path, body, { contentType, cacheControl, upsert = true } = {}) {
      const { error } = await from(bucket).upload(path, body, { contentType, cacheControl, upsert });

      if (error && /already exists|duplicate/i.test(error.message || "")) {
        return { error: { ...error, message: error.message, conflict: true } };
      }

      return { error: error || null };
    },

    async stat(bucket, path) {
      const slash = path.lastIndexOf("/");
      const { data, error } = await from(bucket).list(path.slice(0, slash), { limit: 100, search: path.slice(slash + 1) });

      if (error) {
        throw new Error(error.message || "Uploaded file could not be checked.");
      }

      const entry = (Array.isArray(data) ? data : []).find((item) => item.name === path.slice(slash + 1) && item.id);

      return entry
        ? { size: Number(entry.metadata?.size) || 0, contentType: String(entry.metadata?.mimetype || "").toLowerCase() }
        : null;
    },

    async remove(bucket, paths) {
      const { error } = await from(bucket).remove(paths);
      return { error: error || null };
    },

    async move(bucket, fromPath, toPath) {
      const { error } = await from(bucket).move(fromPath, toPath);
      return { error: error || null };
    },

    listFolder
  };
}

/** The media store this deployment writes to: R2 when configured, else Supabase. */
export function createMediaStorage({ env = process.env, supabase } = {}) {
  const r2 = getR2MediaConfig(env);

  if (r2.isConfigured) {
    return createR2Storage(r2);
  }

  if (!supabase) {
    throw new Error("Media storage needs R2 settings or a Supabase client.");
  }

  return createSupabaseStorage(supabase);
}

/** Supabase Storage regardless of R2 settings - used to copy files out of it. */
export function createSupabaseMediaStorage(supabase) {
  return createSupabaseStorage(supabase);
}

/** R2 regardless of what else is set; throws when R2 is not configured. */
export function createR2MediaStorage(env = process.env) {
  const r2 = getR2MediaConfig(env);

  if (!r2.isConfigured) {
    throw new Error("Set R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET and NEXT_PUBLIC_MEDIA_BASE_URL.");
  }

  return createR2Storage(r2);
}
