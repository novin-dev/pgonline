import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/api/admin-guard";

const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);
const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

const EXT_MAP: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};

export async function POST(request: Request) {
  const guard = await requireAdminApi();
  if (!guard.ok) return guard.response;

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "Invalid multipart upload payload." },
      { status: 400 }
    );
  }

  const file = formData.get("file");
  const propertySlug = String(formData.get("slug") || "property")
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, "")
    .slice(0, 60);

  if (!(file instanceof File)) {
    return NextResponse.json(
      { error: "Please select an image file to upload." },
      { status: 400 }
    );
  }

  if (!ALLOWED_TYPES.has(file.type)) {
    return NextResponse.json(
      { error: "Supported formats: JPEG, PNG, WebP, or AVIF." },
      { status: 400 }
    );
  }

  if (file.size > MAX_SIZE_BYTES) {
    return NextResponse.json(
      { error: "Image must be 5 MB or smaller." },
      { status: 400 }
    );
  }

  const ext = EXT_MAP[file.type] || "jpg";
  const storagePath = `${propertySlug || "property"}/${crypto.randomUUID()}.${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  const { error: uploadError } = await guard.supabase.storage
    .from("property-images")
    .upload(storagePath, buffer, {
      contentType: file.type,
      upsert: false,
    });

  if (uploadError) {
    return NextResponse.json(
      { error: `Image upload failed: ${uploadError.message}` },
      { status: 400 }
    );
  }

  const {
    data: { publicUrl },
  } = guard.supabase.storage.from("property-images").getPublicUrl(storagePath);

  return NextResponse.json(
    {
      storage_path: storagePath,
      image_url: publicUrl,
    },
    { status: 201 }
  );
}

const deleteImageSchema = z.object({
  storage_path: z.string().trim().min(1),
});

export async function DELETE(request: Request) {
  const guard = await requireAdminApi();
  if (!guard.ok) return guard.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const parsed = deleteImageSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Missing storage_path." },
      { status: 400 }
    );
  }

  const { error } = await guard.supabase.storage
    .from("property-images")
    .remove([parsed.data.storage_path]);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ deleted: true });
}
