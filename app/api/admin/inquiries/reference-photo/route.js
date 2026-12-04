import { requireAdminPermission } from "../../../../lib/admin-api-auth";
import { readAdminInquiryPhoto } from "../../../../lib/maris-database";
import { inquiryPhotoName } from "../../../../lib/inquiry-photos";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const privateHeaders = { "Cache-Control": "private, no-store" };

export async function GET(request) {
  const authorization = await requireAdminPermission(request);
  if (!authorization.ok) return authorization.response;

  const inquiryId = request.nextUrl.searchParams.get("id") || "";
  const index = Number(request.nextUrl.searchParams.get("photo"));

  try {
    const photo = await readAdminInquiryPhoto(inquiryId, index);
    if (!photo) return new Response("Photo not found", { status: 404, headers: privateHeaders });

    return new Response(photo, {
      headers: {
        ...privateHeaders,
        "Content-Type": "image/jpeg",
        "Content-Disposition": 'inline; filename="' + inquiryPhotoName(index) + '"',
        "X-Content-Type-Options": "nosniff"
      }
    });
  } catch (error) {
    console.error("Inquiry photo read failed", error);
    return new Response("Photo unavailable", { status: 503, headers: privateHeaders });
  }
}
