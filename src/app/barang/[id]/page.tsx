import type { Metadata } from "next";
import { AREA_BY_ID } from "@/lib/data/areas";
import { rupiah } from "@/lib/format";
import { fetchPublicListing } from "@/lib/server-api";
import { ListingDetail } from "./_components/ListingDetail";

function truncate(text: string, max = 155): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max - 1).trimEnd()}…`;
}

export async function generateMetadata({ params }: PageProps<"/barang/[id]">): Promise<Metadata> {
  const { id } = await params;
  const listing = await fetchPublicListing(id);
  if (!listing) return { title: "Detail barang" };

  const price = `${rupiah(listing.pricePerDay)}/hari`;
  const area = AREA_BY_ID[listing.location.areaId]?.label ?? listing.location.areaId;
  const title = `${listing.title} (${price})`;
  const description = truncate(`Sewa di area ${area} · Penyedia terverifikasi, jaminan tercatat. ${listing.description}`);
  const ogImage = listing.photos[0]
    ? { url: `/og/barang/${listing.id}`, width: 1200, height: 630, alt: listing.title, type: "image/jpeg" }
    : { url: "/opengraph-image", width: 1200, height: 630, alt: listing.title, type: "image/png" };

  return {
    title,
    description,
    openGraph: {
      title: `${listing.title} — ${price}`,
      description,
      type: "website",
      locale: "id_ID",
      url: `/barang/${listing.id}`,
      images: [ogImage],
    },
    twitter: {
      card: "summary_large_image",
      title: `${listing.title} — ${price}`,
      description,
      images: [ogImage.url],
    },
  };
}

export default async function ListingPage({ params }: PageProps<"/barang/[id]">) {
  const { id } = await params;
  return <ListingDetail id={id} />;
}
