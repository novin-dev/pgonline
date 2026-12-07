import { revalidatePath } from "next/cache";

export function revalidatePublicCatalog(slug?: string | null) {
  revalidatePath("/");
  revalidatePath("/boys-pg");
  revalidatePath("/girls-pg");
  revalidatePath("/sitemap.xml");
  if (slug) {
    revalidatePath(`/pg/${slug}`);
  }
}

export function revalidateAllSiteSettings() {
  revalidatePath("/", "layout");
  revalidatePath("/contact");
  revalidatePath("/privacy");
  revalidatePath("/terms");
}
