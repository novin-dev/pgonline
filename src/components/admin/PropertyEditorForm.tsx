"use client";

import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ImagePlus,
  Loader2,
  Plus,
  Save,
  Star,
  Trash2,
  Upload,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  OWNER_PLAN_META,
  STANDARD_AMENITIES,
  STANDARD_ROOM_TYPES,
  UNIVERSITIES,
} from "@/lib/constants";
import { slugifyPropertyName } from "@/lib/slug";
import type {
  AdminProperty,
  OwnerPlanStatus,
  OwnerPlanType,
  PropertyCategory,
} from "@/types/pg";

interface EditableRoom {
  localId: string;
  id?: string;
  room_type: string;
  available_seats: number | null;
  total_capacity: number | null;
  description: string;
}

interface EditableImage {
  localId: string;
  id?: string;
  storage_path: string;
  image_url: string;
  alt_text: string;
  is_cover: boolean;
}

interface PropertyEditorFormProps {
  initialProperty?: AdminProperty | null;
}

export function PropertyEditorForm({
  initialProperty = null,
}: PropertyEditorFormProps) {
  const router = useRouter();
  const isEditing = Boolean(initialProperty);

  const [name, setName] = useState(initialProperty?.name || "");
  const [slug, setSlug] = useState(initialProperty?.slug || "");
  const [slugTouched, setSlugTouched] = useState(Boolean(initialProperty));
  const [category, setCategory] = useState<PropertyCategory>(
    initialProperty?.category || "boys"
  );
  const [isPublished, setIsPublished] = useState(
    initialProperty?.is_published ?? false
  );
  const [isFeatured, setIsFeatured] = useState(
    initialProperty?.is_featured ?? false
  );

  const [locality, setLocality] = useState(
    initialProperty?.locality || "Azara, Guwahati"
  );
  const [address, setAddress] = useState(initialProperty?.address || "");
  const [nearbyUniversity, setNearbyUniversity] = useState(
    initialProperty?.nearby_university || UNIVERSITIES[0].name
  );
  const [distanceFromUniversity, setDistanceFromUniversity] = useState(
    initialProperty?.distance_from_university || ""
  );
  const [secondaryUniversity, setSecondaryUniversity] = useState(
    initialProperty?.secondary_university || ""
  );
  const [distanceFromSecondary, setDistanceFromSecondary] = useState(
    initialProperty?.distance_from_secondary || ""
  );
  const [googleMapsUrl, setGoogleMapsUrl] = useState(
    initialProperty?.google_maps_url || ""
  );
  const [latitude, setLatitude] = useState(
    initialProperty?.latitude !== null && initialProperty?.latitude !== undefined
      ? String(initialProperty.latitude)
      : ""
  );
  const [longitude, setLongitude] = useState(
    initialProperty?.longitude !== null &&
      initialProperty?.longitude !== undefined
      ? String(initialProperty.longitude)
      : ""
  );

  const [description, setDescription] = useState(
    initialProperty?.description || ""
  );
  const [facilitiesNotes, setFacilitiesNotes] = useState(
    initialProperty?.facilities_notes || ""
  );

  const [amenities, setAmenities] = useState<string[]>(
    initialProperty?.amenities || ["Wi-Fi", "Drinking Water", "CCTV"]
  );
  const [customAmenity, setCustomAmenity] = useState("");

  const [rulesText, setRulesText] = useState(
    (initialProperty?.rules || []).join("\n")
  );

  const [roomTypes, setRoomTypes] = useState<EditableRoom[]>(() => {
    if (initialProperty?.room_types?.length) {
      return initialProperty.room_types.map((r) => ({
        localId: r.id,
        id: r.id,
        room_type: r.room_type,
        available_seats: r.available_seats,
        total_capacity: r.total_capacity,
        description: r.description || "",
      }));
    }
    return [
      {
        localId: crypto.randomUUID(),
        room_type: "Single Sharing",
        available_seats: null,
        total_capacity: null,
        description: "",
      },
      {
        localId: crypto.randomUUID(),
        room_type: "Double Sharing",
        available_seats: null,
        total_capacity: null,
        description: "",
      },
    ];
  });

  const [images, setImages] = useState<EditableImage[]>(() =>
    (initialProperty?.images || []).map((img) => ({
      localId: img.id,
      id: img.id,
      storage_path: img.storage_path || "",
      image_url: img.image_url,
      alt_text: img.alt_text || "",
      is_cover: img.is_cover,
    }))
  );
  const [manualImageUrl, setManualImageUrl] = useState("");
  const [uploadingImages, setUploadingImages] = useState(false);

  // Internal Owner & Plan Fields
  const [ownerName, setOwnerName] = useState(
    initialProperty?.owner_details?.owner_name || ""
  );
  const [ownerPhone, setOwnerPhone] = useState(
    initialProperty?.owner_details?.owner_phone || ""
  );
  const [ownerEmail, setOwnerEmail] = useState(
    initialProperty?.owner_details?.owner_email || ""
  );
  const [planType, setPlanType] = useState<OwnerPlanType>(
    initialProperty?.owner_details?.plan_type || "unassigned"
  );
  const [planStatus, setPlanStatus] = useState<OwnerPlanStatus>(
    initialProperty?.owner_details?.plan_status || "pending"
  );
  const [planStartDate, setPlanStartDate] = useState(
    initialProperty?.owner_details?.plan_start_date || ""
  );
  const [planEndDate, setPlanEndDate] = useState(
    initialProperty?.owner_details?.plan_end_date || ""
  );
  const [annualFeePaid, setAnnualFeePaid] = useState(
    initialProperty?.owner_details?.annual_fee_paid ?? false
  );
  const [internalNotes, setInternalNotes] = useState(
    initialProperty?.owner_details?.internal_notes || ""
  );

  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  function handleNameChange(value: string) {
    setName(value);
    if (!slugTouched) {
      setSlug(slugifyPropertyName(value));
    }
  }

  function toggleAmenity(amenity: string) {
    setAmenities((prev) =>
      prev.includes(amenity)
        ? prev.filter((item) => item !== amenity)
        : [...prev, amenity]
    );
  }

  function addCustomAmenity() {
    const trimmed = customAmenity.trim();
    if (!trimmed) return;
    if (!amenities.some((a) => a.toLowerCase() === trimmed.toLowerCase())) {
      setAmenities((prev) => [...prev, trimmed]);
    }
    setCustomAmenity("");
  }

  function addRoomRow(presetType = "Triple Sharing") {
    setRoomTypes((prev) => [
      ...prev,
      {
        localId: crypto.randomUUID(),
        room_type: presetType,
        available_seats: null,
        total_capacity: null,
        description: "",
      },
    ]);
  }

  function updateRoom(localId: string, patch: Partial<EditableRoom>) {
    setRoomTypes((prev) =>
      prev.map((r) => (r.localId === localId ? { ...r, ...patch } : r))
    );
  }

  function removeRoom(localId: string) {
    setRoomTypes((prev) => prev.filter((r) => r.localId !== localId));
  }

  async function handleFileUpload(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;
    setErrorMsg(null);
    setUploadingImages(true);

    try {
      const uploaded: EditableImage[] = [];
      for (const file of Array.from(fileList)) {
        const fd = new FormData();
        fd.append("file", file);
        fd.append("slug", slug || slugifyPropertyName(name) || "pg");

        const res = await fetch("/api/admin/upload", {
          method: "POST",
          body: fd,
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data?.error || `Failed to upload ${file.name}`);
        }
        uploaded.push({
          localId: crypto.randomUUID(),
          storage_path: data.storage_path,
          image_url: data.image_url,
          alt_text: name ? `${name} photo` : "PG accommodation photo",
          is_cover: false,
        });
      }

      setImages((prev) => {
        const combined = [...prev, ...uploaded];
        if (!combined.some((img) => img.is_cover) && combined[0]) {
          combined[0].is_cover = true;
        }
        return combined;
      });
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Image upload failed."
      );
    } finally {
      setUploadingImages(false);
    }
  }

  function addImageByUrl() {
    const url = manualImageUrl.trim();
    if (!url) return;
    setImages((prev) => {
      const next: EditableImage[] = [
        ...prev,
        {
          localId: crypto.randomUUID(),
          storage_path: "",
          image_url: url,
          alt_text: name ? `${name} photo` : "PG property photo",
          is_cover: prev.length === 0,
        },
      ];
      return next;
    });
    setManualImageUrl("");
  }

  function setCoverImage(localId: string) {
    setImages((prev) =>
      prev.map((img) => ({ ...img, is_cover: img.localId === localId }))
    );
  }

  function moveImage(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= images.length) return;
    setImages((prev) => {
      const copy = [...prev];
      const [item] = copy.splice(index, 1);
      copy.splice(target, 0, item);
      return copy;
    });
  }

  function removeImage(localId: string) {
    setImages((prev) => {
      const next = prev.filter((img) => img.localId !== localId);
      if (next.length > 0 && !next.some((img) => img.is_cover)) {
        next[0].is_cover = true;
      }
      return next;
    });
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setSaving(true);

    const parsedLat = latitude.trim() ? Number(latitude.trim()) : null;
    const parsedLng = longitude.trim() ? Number(longitude.trim()) : null;

    const payload = {
      name: name.trim(),
      slug: slug.trim() || slugifyPropertyName(name),
      category,
      description: description.trim(),
      address: address.trim(),
      locality: locality.trim() || "Azara, Guwahati",
      nearby_university: nearbyUniversity.trim(),
      distance_from_university: distanceFromUniversity.trim() || null,
      secondary_university: secondaryUniversity.trim() || null,
      distance_from_secondary: distanceFromSecondary.trim() || null,
      google_maps_url: googleMapsUrl.trim() || null,
      latitude: Number.isFinite(parsedLat) ? parsedLat : null,
      longitude: Number.isFinite(parsedLng) ? parsedLng : null,
      amenities,
      rules: rulesText
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean),
      facilities_notes: facilitiesNotes.trim(),
      is_featured: isFeatured,
      is_published: isPublished,
      room_types: roomTypes.map((r, index) => ({
        id: r.id,
        room_type: r.room_type.trim(),
        available_seats: r.available_seats,
        total_capacity: r.total_capacity,
        description: r.description.trim(),
        sort_order: index,
      })),
      images: images.map((img, index) => ({
        id: img.id,
        storage_path: img.storage_path,
        image_url: img.image_url,
        alt_text: img.alt_text.trim(),
        is_cover: img.is_cover,
        sort_order: index,
      })),
      owner_details: {
        owner_name: ownerName.trim(),
        owner_phone: ownerPhone.trim(),
        owner_email: ownerEmail.trim(),
        plan_type: planType,
        plan_status: planStatus,
        plan_start_date: planStartDate || null,
        plan_end_date: planEndDate || null,
        annual_fee_paid: annualFeePaid,
        internal_notes: internalNotes.trim(),
      },
    };

    try {
      const endpoint = isEditing
        ? `/api/admin/properties/${initialProperty!.id}`
        : "/api/admin/properties";
      const method = isEditing ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data?.error || "Failed to save property.");
        return;
      }

      setSuccessMsg(
        isEditing
          ? "Property changes saved and live pages refreshed."
          : "Property created successfully."
      );

      if (!isEditing && data?.property?.id) {
        router.push(`/admin/properties/${data.property.id}`);
        router.refresh();
      } else {
        router.refresh();
      }
    } catch {
      setErrorMsg("Network error while saving property.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!initialProperty) return;
    if (
      !window.confirm(
        `Delete "${initialProperty.name}" permanently? This removes all photos, room types, and owner plan records for this property.`
      )
    ) {
      return;
    }

    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/properties/${initialProperty.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = await res.json();
        setErrorMsg(data?.error || "Failed to delete property.");
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setErrorMsg("Network error while deleting property.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <form onSubmit={handleSave} className="space-y-6 pb-12">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#5C6F8C] hover:text-[#172B4D]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Admin Dashboard
          </Link>
          <h1 className="mt-1.5 font-heading text-2xl font-extrabold text-[#172B4D]">
            {isEditing ? `Edit: ${initialProperty?.name}` : "Add New PG Property"}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {isEditing && initialProperty?.is_published && (
            <Link
              href={`/pg/${initialProperty.slug}`}
              target="_blank"
              className="rounded-lg border border-[#DCE4EE] bg-white px-4 py-2 text-xs font-bold text-[#172B4D] hover:bg-[#F4F7FB]"
            >
              View Public Page
            </Link>
          )}
          {isEditing && (
            <button
              type="button"
              onClick={handleDelete}
              disabled={deleting}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#F6B8B3] bg-[#FDECEC] px-3.5 py-2 text-xs font-bold text-[#9E2A1F] hover:bg-[#fbd9d7]"
            >
              <Trash2 className="h-3.5 w-3.5" />
              {deleting ? "Deleting..." : "Delete"}
            </button>
          )}
          <button
            type="submit"
            disabled={saving || uploadingImages}
            className="inline-flex items-center gap-2 rounded-lg bg-[#FFB547] px-5 py-2 text-sm font-bold text-[#172B4D] hover:bg-[#F5A32B] disabled:opacity-60"
          >
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                {isEditing ? "Save Changes" : "Create Property"}
              </>
            )}
          </button>
        </div>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="rounded-xl border border-[#F6B8B3] bg-[#FDECEC] p-4 text-sm text-[#9E2A1F] flex items-start gap-2.5"
        >
          <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div className="rounded-xl border border-[#A7E5CE] bg-[#E9F8F2] p-4 text-sm text-[#126E4F] flex items-start gap-2.5">
          <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* 1. Core Information */}
      <section className="rounded-2xl border border-[#DCE4EE] bg-white p-5 sm:p-6 space-y-4">
        <h2 className="font-heading text-lg font-bold text-[#172B4D]">
          1. Property Identity &amp; Visibility
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-[#172B4D] mb-1">
              Property Name <span className="text-[#DC4C3E]">*</span>
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => handleNameChange(e.target.value)}
              placeholder="e.g. Brahmaputra Scholar Boys PG"
              className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#172B4D]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#172B4D] mb-1">
              SEO URL Slug <span className="text-[#DC4C3E]">*</span>
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                required
                value={slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setSlug(e.target.value.toLowerCase());
                }}
                placeholder="brahmaputra-scholar-boys-pg"
                className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm font-mono text-[#172B4D]"
              />
              <button
                type="button"
                onClick={() => {
                  setSlugTouched(false);
                  setSlug(slugifyPropertyName(name));
                }}
                className="shrink-0 rounded-lg border border-[#DCE4EE] bg-[#F4F7FB] px-3 py-2 text-xs font-bold text-[#172B4D]"
              >
                Auto
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#172B4D] mb-1">
              Category (Only Boys PG or Girls PG) <span className="text-[#DC4C3E]">*</span>
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as PropertyCategory)}
              className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm font-semibold text-[#172B4D]"
            >
              <option value="boys">Boys PG (includes Boys Hostels)</option>
              <option value="girls">Girls PG (includes Girls Hostels)</option>
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-6 pt-5">
            <label className="inline-flex items-center gap-2 cursor-pointer text-sm font-semibold text-[#172B4D]">
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
                className="h-4 w-4 accent-[#29B887]"
              />
              Published on Public Website
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer text-sm font-semibold text-[#172B4D]">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="h-4 w-4 accent-[#FFB547]"
              />
              Featured on Homepage
            </label>
          </div>
        </div>
      </section>

      {/* 2. Location & Campus Distances */}
      <section className="rounded-2xl border border-[#DCE4EE] bg-white p-5 sm:p-6 space-y-4">
        <h2 className="font-heading text-lg font-bold text-[#172B4D]">
          2. Location, Campus Distances &amp; Google Maps
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-[#172B4D] mb-1">
              Locality / Area
            </label>
            <input
              type="text"
              value={locality}
              onChange={(e) => setLocality(e.target.value)}
              placeholder="e.g. Hathkhowapara, Azara"
              className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#172B4D]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#172B4D] mb-1">
              Full Address <span className="text-[#DC4C3E]">*</span>
            </label>
            <input
              type="text"
              required
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="House/Lane number, landmark, Azara, Guwahati 781017"
              className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#172B4D]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#172B4D] mb-1">
              Primary Nearby University <span className="text-[#DC4C3E]">*</span>
            </label>
            <input
              type="text"
              required
              value={nearbyUniversity}
              onChange={(e) => setNearbyUniversity(e.target.value)}
              className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#172B4D]"
            />
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {UNIVERSITIES.map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => setNearbyUniversity(u.name)}
                  className="rounded border border-[#DCE4EE] bg-[#F4F7FB] px-2 py-0.5 text-[11px] font-semibold text-[#4A5D7A] hover:text-[#172B4D]"
                >
                  Use {u.shortName}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#172B4D] mb-1">
              Distance from Primary University
            </label>
            <input
              type="text"
              value={distanceFromUniversity}
              onChange={(e) => setDistanceFromUniversity(e.target.value)}
              placeholder="e.g. 500 m (6 min walk)"
              className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#172B4D]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#172B4D] mb-1">
              Secondary University (Optional)
            </label>
            <input
              type="text"
              value={secondaryUniversity}
              onChange={(e) => setSecondaryUniversity(e.target.value)}
              placeholder="e.g. Assam Don Bosco University (ADBU), Azara"
              className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#172B4D]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#172B4D] mb-1">
              Distance from Secondary University
            </label>
            <input
              type="text"
              value={distanceFromSecondary}
              onChange={(e) => setDistanceFromSecondary(e.target.value)}
              placeholder="e.g. 2.5 km (10 min commute)"
              className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#172B4D]"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-[#172B4D] mb-1">
              Google Maps Link
            </label>
            <input
              type="url"
              value={googleMapsUrl}
              onChange={(e) => setGoogleMapsUrl(e.target.value)}
              placeholder="https://maps.google.com/..."
              className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#172B4D]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#172B4D] mb-1">
              Latitude (Optional)
            </label>
            <input
              type="text"
              value={latitude}
              onChange={(e) => setLatitude(e.target.value)}
              placeholder="26.1325"
              className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#172B4D]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#172B4D] mb-1">
              Longitude (Optional)
            </label>
            <input
              type="text"
              value={longitude}
              onChange={(e) => setLongitude(e.target.value)}
              placeholder="91.6138"
              className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#172B4D]"
            />
          </div>
        </div>
      </section>

      {/* 3. Room Types & Available Seats (No Public Rent!) */}
      <section className="rounded-2xl border border-[#DCE4EE] bg-white p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-heading text-lg font-bold text-[#172B4D]">
              3. Room-Sharing Types &amp; Available Seats
            </h2>
            <p className="text-xs text-[#5C6F8C]">
              Leave seats as &ldquo;To be confirmed&rdquo; if unknown. Monthly
              rent is never displayed publicly.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {STANDARD_ROOM_TYPES.map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => addRoomRow(type)}
                className="inline-flex items-center gap-1 rounded-lg border border-[#DCE4EE] bg-[#F4F7FB] px-2.5 py-1.5 text-xs font-bold text-[#172B4D] hover:bg-[#E7EEF7]"
              >
                <Plus className="h-3 w-3" />
                {type}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          {roomTypes.map((room) => {
            const isUnknown = room.available_seats === null;
            return (
              <div
                key={room.localId}
                className="rounded-xl border border-[#DCE4EE] bg-[#F4F7FB] p-4 grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-end"
              >
                <div className="sm:col-span-3">
                  <label className="block text-[11px] font-bold text-[#172B4D] mb-1">
                    Room Type
                  </label>
                  <input
                    type="text"
                    required
                    value={room.room_type}
                    onChange={(e) =>
                      updateRoom(room.localId, { room_type: e.target.value })
                    }
                    className="w-full rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-sm text-[#172B4D]"
                  />
                </div>

                <div className="sm:col-span-3">
                  <label className="block text-[11px] font-bold text-[#172B4D] mb-1">
                    Available Seats
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min={0}
                      disabled={isUnknown}
                      value={isUnknown ? "" : String(room.available_seats)}
                      onChange={(e) =>
                        updateRoom(room.localId, {
                          available_seats:
                            e.target.value === ""
                              ? 0
                              : Math.max(0, Number(e.target.value)),
                        })
                      }
                      placeholder={isUnknown ? "Unconfirmed" : "0"}
                      className="w-24 rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-sm text-[#172B4D] disabled:bg-[#E2E8F0]"
                    />
                    <label className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4A5D7A] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isUnknown}
                        onChange={(e) =>
                          updateRoom(room.localId, {
                            available_seats: e.target.checked ? null : 0,
                          })
                        }
                        className="h-3.5 w-3.5"
                      />
                      Unknown
                    </label>
                  </div>
                </div>

                <div className="sm:col-span-5">
                  <label className="block text-[11px] font-bold text-[#172B4D] mb-1">
                    Room Notes (Facilities only, no rent)
                  </label>
                  <input
                    type="text"
                    value={room.description}
                    onChange={(e) =>
                      updateRoom(room.localId, { description: e.target.value })
                    }
                    placeholder="e.g. Study table, cupboard, attached washroom"
                    className="w-full rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-sm text-[#172B4D]"
                  />
                </div>

                <div className="sm:col-span-1 flex justify-end">
                  <button
                    type="button"
                    onClick={() => removeRoom(room.localId)}
                    aria-label="Remove room type"
                    className="rounded-lg border border-[#F6B8B3] bg-white p-2 text-[#9E2A1F] hover:bg-[#FDECEC]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. Images & Supabase Storage Upload */}
      <section className="rounded-2xl border border-[#DCE4EE] bg-white p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-heading text-lg font-bold text-[#172B4D]">
              4. Property Photos
            </h2>
            <p className="text-xs text-[#5C6F8C]">
              Upload multiple property images (JPEG, PNG, WebP, max 5 MB each)
              directly to Supabase Storage.
            </p>
          </div>
        </div>

        <label className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#CBD5E1] bg-[#F4F7FB] p-6 text-center cursor-pointer hover:border-[#172B4D] transition-colors">
          {uploadingImages ? (
            <div className="flex items-center gap-2 text-sm font-bold text-[#172B4D]">
              <Loader2 className="h-5 w-5 animate-spin text-[#FFB547]" />
              Uploading images to Supabase Storage...
            </div>
          ) : (
            <>
              <Upload className="h-6 w-6 text-[#172B4D] mb-2" />
              <span className="text-sm font-bold text-[#172B4D]">
                Click to select multiple property photos
              </span>
              <span className="text-xs text-[#5C6F8C] mt-0.5">
                Exterior, rooms, study desks, dining area (up to 5 MB per photo)
              </span>
            </>
          )}
          <input
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp,image/avif"
            disabled={uploadingImages}
            onChange={(e) => handleFileUpload(e.target.files)}
            className="hidden"
          />
        </label>

        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="url"
            value={manualImageUrl}
            onChange={(e) => setManualImageUrl(e.target.value)}
            placeholder="Or paste an existing verified image URL (https://...)"
            className="flex-1 rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#172B4D]"
          />
          <button
            type="button"
            onClick={addImageByUrl}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#172B4D] bg-white px-4 py-2 text-xs font-bold text-[#172B4D] hover:bg-[#F4F7FB]"
          >
            <ImagePlus className="h-4 w-4" />
            Add URL
          </button>
        </div>

        {images.length > 0 && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {images.map((img, idx) => (
              <div
                key={img.localId}
                className="overflow-hidden rounded-xl border border-[#DCE4EE] bg-[#F4F7FB] flex flex-col"
              >
                <div className="relative aspect-[4/3] bg-[#E2E8F0]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={img.image_url}
                    alt={img.alt_text || "Uploaded preview"}
                    className="h-full w-full object-cover"
                  />
                  {img.is_cover && (
                    <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded bg-[#172B4D] px-2 py-0.5 text-[11px] font-bold text-[#FFB547]">
                      <Star className="h-3 w-3 fill-current" />
                      Cover
                    </span>
                  )}
                </div>

                <div className="p-3 space-y-2">
                  <input
                    type="text"
                    value={img.alt_text}
                    onChange={(e) =>
                      setImages((prev) =>
                        prev.map((item) =>
                          item.localId === img.localId
                            ? { ...item, alt_text: e.target.value }
                            : item
                        )
                      )
                    }
                    placeholder="SEO image alt text..."
                    className="w-full rounded border border-[#CBD5E1] bg-white px-2 py-1 text-xs text-[#172B4D]"
                  />

                  <div className="flex items-center justify-between gap-1">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => moveImage(idx, -1)}
                        disabled={idx === 0}
                        aria-label="Move image left"
                        className="rounded border border-[#DCE4EE] bg-white p-1 text-[#172B4D] disabled:opacity-40"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveImage(idx, 1)}
                        disabled={idx === images.length - 1}
                        aria-label="Move image right"
                        className="rounded border border-[#DCE4EE] bg-white p-1 text-[#172B4D] disabled:opacity-40"
                      >
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                      {!img.is_cover && (
                        <button
                          type="button"
                          onClick={() => setCoverImage(img.localId)}
                          className="rounded border border-[#DCE4EE] bg-white px-2 py-1 text-[11px] font-bold text-[#172B4D]"
                        >
                          Set Cover
                        </button>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => removeImage(img.localId)}
                      aria-label="Remove image"
                      className="rounded border border-[#F6B8B3] bg-white p-1 text-[#9E2A1F] hover:bg-[#FDECEC]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 5. Description, Amenities & House Rules */}
      <section className="rounded-2xl border border-[#DCE4EE] bg-white p-5 sm:p-6 space-y-5">
        <h2 className="font-heading text-lg font-bold text-[#172B4D]">
          5. Description, Amenities &amp; House Rules
        </h2>

        <div>
          <label className="block text-xs font-semibold text-[#172B4D] mb-1">
            Property Overview Description
          </label>
          <textarea
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe the environment, proximity to GCU/ADBU, room setup, meals, and security..."
            className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#172B4D]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#172B4D] mb-2">
            Amenities
          </label>
          <div className="flex flex-wrap gap-2">
            {STANDARD_AMENITIES.map((item) => {
              const selected = amenities.includes(item);
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => toggleAmenity(item)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    selected
                      ? "border-[#172B4D] bg-[#172B4D] text-white"
                      : "border-[#DCE4EE] bg-[#F4F7FB] text-[#4A5D7A] hover:text-[#172B4D]"
                  }`}
                >
                  {item}
                </button>
              );
            })}
            {amenities
              .filter(
                (a) =>
                  !STANDARD_AMENITIES.includes(
                    a as (typeof STANDARD_AMENITIES)[number]
                  )
              )
              .map((custom) => (
                <button
                  key={custom}
                  type="button"
                  onClick={() => toggleAmenity(custom)}
                  className="rounded-lg border border-[#172B4D] bg-[#172B4D] px-3 py-1.5 text-xs font-semibold text-white"
                >
                  {custom} ×
                </button>
              ))}
          </div>

          <div className="mt-3 flex gap-2 max-w-md">
            <input
              type="text"
              value={customAmenity}
              onChange={(e) => setCustomAmenity(e.target.value)}
              placeholder="Add custom amenity..."
              className="flex-1 rounded-lg border border-[#CBD5E1] px-3 py-1.5 text-xs text-[#172B4D]"
            />
            <button
              type="button"
              onClick={addCustomAmenity}
              className="rounded-lg border border-[#DCE4EE] bg-[#F4F7FB] px-3 py-1.5 text-xs font-bold text-[#172B4D]"
            >
              Add
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-[#172B4D] mb-1">
              House Rules (One rule per line)
            </label>
            <textarea
              rows={4}
              value={rulesText}
              onChange={(e) => setRulesText(e.target.value)}
              placeholder={"Gate closing time: 10:00 PM\nValid college ID required\nNo loud music after 10:30 PM"}
              className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#172B4D]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#172B4D] mb-1">
              Additional Facilities Notes
            </label>
            <textarea
              rows={4}
              value={facilitiesNotes}
              onChange={(e) => setFacilitiesNotes(e.target.value)}
              placeholder="e.g. Vegetarian & non-vegetarian meal options, backup generator for Wi-Fi..."
              className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#172B4D]"
            />
          </div>
        </div>
      </section>

      {/* 6. Internal Owner Contact & Business Plan (Private Admin-Only) */}
      <section className="rounded-2xl border border-[#CBD5E1] bg-[#F8FAFC] p-5 sm:p-6 space-y-4">
        <div className="border-b border-[#DCE4EE] pb-3">
          <span className="inline-flex rounded bg-[#172B4D] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#FFB547]">
            Private — Never Shown Publicly
          </span>
          <h2 className="mt-1 font-heading text-lg font-bold text-[#172B4D]">
            6. Property Owner Contact &amp; Partnership Plan
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-semibold text-[#172B4D] mb-1">
              Owner / Caretaker Name
            </label>
            <input
              type="text"
              value={ownerName}
              onChange={(e) => setOwnerName(e.target.value)}
              className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#172B4D]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#172B4D] mb-1">
              Owner Phone
            </label>
            <input
              type="tel"
              value={ownerPhone}
              onChange={(e) => setOwnerPhone(e.target.value)}
              className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#172B4D]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#172B4D] mb-1">
              Owner Email (Optional)
            </label>
            <input
              type="email"
              value={ownerEmail}
              onChange={(e) => setOwnerEmail(e.target.value)}
              className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#172B4D]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-[#172B4D] mb-1">
              Owner Partnership Plan
            </label>
            <select
              value={planType}
              onChange={(e) => setPlanType(e.target.value as OwnerPlanType)}
              className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm font-medium text-[#172B4D]"
            >
              <option value="unassigned">Not Assigned</option>
              <option value="plan_a_annual">
                Plan A — ₹3,499/year (One-time annual fee, 0% commission)
              </option>
              <option value="plan_b_admission">
                Plan B — Free onboarding, ₹1,000 one-time per student admission
              </option>
            </select>
            <p className="mt-1 text-[11px] text-[#5C6F8C]">
              {OWNER_PLAN_META[planType].summary}
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#172B4D] mb-1">
              Plan Status
            </label>
            <select
              value={planStatus}
              onChange={(e) => setPlanStatus(e.target.value as OwnerPlanStatus)}
              className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#172B4D]"
            >
              <option value="pending">Pending</option>
              <option value="active">Active</option>
              <option value="expired">Expired</option>
              <option value="paused">Paused</option>
            </select>
          </div>

          <div className="flex items-center pt-5">
            <label className="inline-flex items-center gap-2 text-xs font-bold text-[#172B4D] cursor-pointer">
              <input
                type="checkbox"
                checked={annualFeePaid}
                onChange={(e) => setAnnualFeePaid(e.target.checked)}
                className="h-4 w-4 accent-[#29B887]"
              />
              Plan A Annual Fee Received
            </label>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#172B4D] mb-1">
              Plan Start Date
            </label>
            <input
              type="date"
              value={planStartDate}
              onChange={(e) => setPlanStartDate(e.target.value)}
              className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#172B4D]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#172B4D] mb-1">
              Plan End Date
            </label>
            <input
              type="date"
              value={planEndDate}
              onChange={(e) => setPlanEndDate(e.target.value)}
              className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#172B4D]"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-[#172B4D] mb-1">
              Internal Owner Notes
            </label>
            <input
              type="text"
              value={internalNotes}
              onChange={(e) => setInternalNotes(e.target.value)}
              placeholder="Private notes about owner agreement or inspection..."
              className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#172B4D]"
            />
          </div>
        </div>
      </section>
    </form>
  );
}
