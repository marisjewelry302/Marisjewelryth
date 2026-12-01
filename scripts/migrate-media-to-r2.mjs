// Moves product photos and turntables from Supabase Storage to Cloudflare R2.
//
//   node scripts/migrate-media-to-r2.mjs                    report only
//   node scripts/migrate-media-to-r2.mjs --apply            copy to R2, then repoint rows
//   node scripts/migrate-media-to-r2.mjs --purge-supabase   delete Supabase copies already in R2
//
// --apply copies every file (skipping ones R2 already holds at the same size),
// then rewrites product_images.image_url and the product media columns from the
// Supabase URL to the R2 URL, keeping any ?v= cache-buster. A row is repointed
// only when its file is confirmed in R2. Run it again any time: it resumes.
//
// --purge-supabase is the step that frees the Supabase quota. It deletes only
// files R2 holds at the same size, and only once no row still points at
// Supabase. Deleted files cannot be recovered from Supabase, so check the site
// on R2 first.
//
// Supabase must be serving (not restricted) for the copy: files are read
// through its API.

import { readFile } from "node:fs/promises";
import {
  createR2MediaStorage,
  createSupabaseAdminClient,
  createSupabaseMediaStorage,
  parseMediaUrl,
  selectAllRows
} from "../app/lib/maris-database.js";

const BUCKETS = ["product-images", "product-videos"];
const PRODUCT_MEDIA_COLUMNS = ["cover_image_url", "hover_image_url", "video_url", "video_poster_url"];
const SKIP_PREFIX = "_orphaned/";
const SUPABASE_URL_MARK = "/storage/v1/object/public/";

async function loadLocalEnv(fileName) {
  let fileBody = "";

  try {
    fileBody = await readFile(new URL(`../${fileName}`, import.meta.url), "utf8");
  } catch (error) {
    if (error?.code === "ENOENT") return;
    throw error;
  }

  for (const rawLine of fileBody.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;

    const separatorIndex = line.indexOf("=");
    if (separatorIndex === -1) continue;

    const key = line.slice(0, separatorIndex).trim();
    let value = line.slice(separatorIndex + 1).trim();

    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }

    if (!(key in process.env)) process.env[key] = value;
  }
}

function megabytes(bytes) {
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

async function listSupabaseFiles(supabaseStorage) {
  const files = [];

  for (const bucket of BUCKETS) {
    const listed = await supabaseStorage.listFolder(bucket);
    files.push(...listed.filter((file) => !file.path.endsWith(".emptyFolderPlaceholder")));
  }

  return files;
}

async function sameInR2(r2, file) {
  const object = await r2.stat(file.bucket, file.path);
  return Boolean(object) && (!file.size || object.size === file.size);
}

async function copyFile(supabase, r2, file) {
  const { data, error } = await supabase.storage.from(file.bucket).download(file.path);

  if (error || !data) {
    throw new Error(error?.message || "download failed");
  }

  const body = Buffer.from(await data.arrayBuffer());
  const { error: uploadError } = await r2.upload(file.bucket, file.path, body, {
    contentType: data.type || "application/octet-stream",
    cacheControl: "31536000",
    upsert: true
  });

  if (uploadError) {
    throw new Error(uploadError.message);
  }
}

// Every stored media URL that still points at Supabase.
async function readSupabaseUrls(supabase) {
  const rows = [];
  const images = await selectAllRows(supabase, "product_images", "id, image_url");
  const products = await selectAllRows(supabase, "products", ["id", ...PRODUCT_MEDIA_COLUMNS].join(", "));

  if (images.error) throw new Error(`Could not read product_images: ${images.error.message}`);
  if (products.error) throw new Error(`Could not read products: ${products.error.message}`);

  for (const row of images.data) {
    if (String(row.image_url || "").includes(SUPABASE_URL_MARK)) {
      rows.push({ table: "product_images", id: row.id, column: "image_url", url: row.image_url });
    }
  }

  for (const row of products.data) {
    for (const column of PRODUCT_MEDIA_COLUMNS) {
      if (String(row[column] || "").includes(SUPABASE_URL_MARK)) {
        rows.push({ table: "products", id: row.id, column, url: row[column] });
      }
    }
  }

  return rows;
}

function toR2Url(r2, url) {
  const object = parseMediaUrl(url, {});
  const query = /[?#].*$/.exec(url)?.[0] || "";
  return object ? { object, url: `${r2.publicUrl(object.bucket, object.path)}${query}` } : null;
}

async function main() {
  await loadLocalEnv(".env.local");
  await loadLocalEnv(".env");

  const apply = process.argv.includes("--apply");
  const purge = process.argv.includes("--purge-supabase");
  const supabase = createSupabaseAdminClient(process.env);
  const supabaseStorage = createSupabaseMediaStorage(supabase);
  const r2 = createR2MediaStorage(process.env);

  const all = await listSupabaseFiles(supabaseStorage);
  const files = all.filter((file) => !file.path.startsWith(SKIP_PREFIX));
  const skipped = all.filter((file) => file.path.startsWith(SKIP_PREFIX));
  const total = files.reduce((sum, file) => sum + file.size, 0);

  console.log(`Supabase Storage: ${files.length} files, ${megabytes(total)}.`);
  if (skipped.length) {
    console.log(`Leaving out ${skipped.length} files already set aside in ${SKIP_PREFIX} (${megabytes(skipped.reduce((sum, file) => sum + file.size, 0))}).`);
  }

  const pending = await readSupabaseUrls(supabase);
  console.log(`Rows still pointing at Supabase: ${pending.length}.`);

  if (purge) {
    if (pending.length) {
      throw new Error("Rows still point at Supabase. Run --apply until this reaches 0 before purging.");
    }

    const byBucket = new Map();

    for (const file of all) {
      if (file.path.startsWith(SKIP_PREFIX) || await sameInR2(r2, file)) {
        byBucket.set(file.bucket, [...(byBucket.get(file.bucket) || []), file.path]);
      } else {
        console.log(`  keeping ${file.bucket}/${file.path} (not in R2)`);
      }
    }

    let removed = 0;

    for (const [bucket, paths] of byBucket) {
      for (let index = 0; index < paths.length; index += 100) {
        const chunk = paths.slice(index, index + 100);
        const { error } = await supabaseStorage.remove(bucket, chunk);

        if (error) {
          console.error(`  could not delete from ${bucket}: ${error.message}`);
          process.exitCode = 1;
        } else {
          removed += chunk.length;
        }
      }
    }

    console.log(`\nDeleted ${removed} files from Supabase Storage.`);
    return;
  }

  if (!apply) {
    console.log("\nReport only. Re-run with --apply to copy files to R2 and repoint rows.");
    return;
  }

  let copied = 0;
  let already = 0;
  const failed = [];

  for (const [index, file] of files.entries()) {
    const label = `[${index + 1}/${files.length}] ${file.bucket}/${file.path}`;

    try {
      if (await sameInR2(r2, file)) {
        already += 1;
        continue;
      }

      await copyFile(supabase, r2, file);
      copied += 1;
      console.log(`  copied ${label} (${megabytes(file.size)})`);
    } catch (error) {
      failed.push(label);
      console.error(`  failed ${label}: ${error instanceof Error ? error.message : error}`);
    }
  }

  console.log(`\nCopied ${copied}, already in R2 ${already}, failed ${failed.length}.`);

  let repointed = 0;
  let missing = 0;

  for (const row of pending) {
    const target = toR2Url(r2, row.url);

    if (!target || !await r2.stat(target.object.bucket, target.object.path)) {
      missing += 1;
      console.error(`  not repointed ${row.table}.${row.column} ${row.id}: file is not in R2`);
      continue;
    }

    const { error } = await supabase.from(row.table).update({ [row.column]: target.url }).eq("id", row.id);

    if (error) {
      missing += 1;
      console.error(`  could not update ${row.table} ${row.id}: ${error.message}`);
      continue;
    }

    repointed += 1;
  }

  console.log(`Repointed ${repointed} of ${pending.length} rows to R2.`);

  if (failed.length || missing) {
    console.log("Some files or rows did not move. Fix the errors above and run --apply again; it resumes.");
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
