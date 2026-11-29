import sharp from "sharp";
import { fetchPublicListing, readListingPhotoBuffer } from "@/lib/server-api";

export const runtime = "nodejs";

/**
 * Serves a 1200x630 JPEG preview image for a listing.
 * WhatsApp and several social crawlers handle JPEG/PNG reliably but often skip WebP,
 * so we transcode and crop the listing's cover photo on the fly.
 */
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const listing = await fetchPublicListing(id);
  const src = listing?.photos?.[0];

  if (src) {
    const raw = await readListingPhotoBuffer(src);
    if (raw) {
      try {
        const jpeg = await sharp(raw)
          .rotate()
          .resize(1200, 630, { fit: "cover", position: "attention" })
          .jpeg({ quality: 84, mozjpeg: true })
          .toBuffer();

        return new Response(new Uint8Array(jpeg), {
          status: 200,
          headers: {
            "Content-Type": "image/jpeg",
            "Content-Length": String(jpeg.byteLength),
            "Cache-Control": "public, max-age=300, s-maxage=300, stale-while-revalidate=86400",
          },
        });
      } catch {
        // Fall through to default branded OG image.
      }
    }
  }

  return Response.redirect(new URL("/opengraph-image", request.url), 307);
}
