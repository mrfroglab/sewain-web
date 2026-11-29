import type { Metadata } from "next";
import { AREA_BY_ID } from "@/lib/data/areas";
import { fetchPublicUser } from "@/lib/server-api";
import { PublicProfile } from "./_components/PublicProfile";

export async function generateMetadata({ params }: PageProps<"/u/[id]">): Promise<Metadata> {
  const { id } = await params;
  const profile = await fetchPublicUser(id);
  if (!profile) return { title: "Profil pengguna" };

  const { user, listings } = profile;
  const name = user.store?.name || user.nickname || user.name.split(" ")[0];
  const area = AREA_BY_ID[user.areaId]?.label ?? user.areaId;
  const verified = user.verification.status === "terverifikasi" ? "Terverifikasi · " : "";
  const description = `${verified}Area ${area} · ${listings.length} barang aktif disewakan di Sewain.`;
  const firstListingWithPhoto = listings.find((l) => l.photos[0]);
  const ogImage = firstListingWithPhoto
    ? { url: `/og/barang/${firstListingWithPhoto.id}`, width: 1200, height: 630, alt: name, type: "image/jpeg" }
    : { url: "/opengraph-image", width: 1200, height: 630, alt: name, type: "image/png" };

  return {
    title: name,
    description,
    openGraph: {
      title: `${name} · Sewain`,
      description,
      type: "profile",
      locale: "id_ID",
      url: `/u/${user.id}`,
      images: [ogImage],
    },
    twitter: {
      card: "summary_large_image",
      title: `${name} · Sewain`,
      description,
      images: [ogImage.url],
    },
  };
}

export default async function ProfilePage({ params }: PageProps<"/u/[id]">) {
  const { id } = await params;
  return <PublicProfile id={id} />;
}
