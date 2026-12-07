"use client";

import {
  BedDouble,
  Briefcase,
  Building2,
  CheckCircle2,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  Inbox,
  Loader2,
  Mail,
  MessageCircle,
  Plus,
  Save,
  Search,
  Settings,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  computePropertyAvailability,
  formatUpdatedDate,
} from "@/lib/availability";
import {
  ENQUIRY_STATUS_META,
  OWNER_PLAN_META,
} from "@/lib/constants";
import type {
  AdminProperty,
  AdmissionRecord,
  ContactMessageRecord,
  ContactMessageStatus,
  DashboardStats,
  EnquiryRecord,
  EnquiryStatus,
  SiteSettings,
} from "@/types/pg";

type AdminTab =
  | "overview"
  | "properties"
  | "availability"
  | "enquiries"
  | "plans"
  | "settings";

interface AdminDashboardClientProps {
  initialProperties: AdminProperty[];
  initialEnquiries: EnquiryRecord[];
  initialAdmissions: AdmissionRecord[];
  initialContacts: ContactMessageRecord[];
  initialSettings: SiteSettings;
  stats: DashboardStats;
}

export function AdminDashboardClient({
  initialProperties,
  initialEnquiries,
  initialAdmissions,
  initialContacts,
  initialSettings,
  stats,
}: AdminDashboardClientProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [toast, setToast] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Properties state
  const [properties, setProperties] =
    useState<AdminProperty[]>(initialProperties);
  const [propSearch, setPropSearch] = useState("");
  const [propCatFilter, setPropCatFilter] = useState<"all" | "boys" | "girls">(
    "all"
  );
  const [propStatusFilter, setPropStatusFilter] = useState<
    "all" | "published" | "draft"
  >("all");
  const [busyPropertyId, setBusyPropertyId] = useState<string | null>(null);

  // Quick availability edits map: propertyId -> editable rooms
  const [availabilityDrafts, setAvailabilityDrafts] = useState<
    Record<
      string,
      Array<{
        id: string;
        room_type: string;
        available_seats: number | null;
        total_capacity: number | null;
        description: string;
      }>
    >
  >(() => {
    const map: Record<
      string,
      Array<{
        id: string;
        room_type: string;
        available_seats: number | null;
        total_capacity: number | null;
        description: string;
      }>
    > = {};
    for (const p of initialProperties) {
      map[p.id] = p.room_types.map((r) => ({
        id: r.id,
        room_type: r.room_type,
        available_seats: r.available_seats,
        total_capacity: r.total_capacity,
        description: r.description,
      }));
    }
    return map;
  });

  // Enquiries state
  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>(initialEnquiries);
  const [enquirySearch, setEnquirySearch] = useState("");
  const [enquiryStatusFilter, setEnquiryStatusFilter] = useState<string>("all");
  const [enquiryPropFilter, setEnquiryPropFilter] = useState<string>("all");
  const [selectedEnquiry, setSelectedEnquiry] = useState<EnquiryRecord | null>(
    initialEnquiries[0] ?? null
  );
  const [enquiryStatusDraft, setEnquiryStatusDraft] = useState<EnquiryStatus>(
    initialEnquiries[0]?.status ?? "new"
  );
  const [enquiryNotesDraft, setEnquiryNotesDraft] = useState(
    initialEnquiries[0]?.admin_notes ?? ""
  );
  const [confirmRoomType, setConfirmRoomType] = useState(
    initialEnquiries[0]?.preferred_room_type || "Double Sharing"
  );
  const [recordAdmission, setRecordAdmission] = useState(true);
  const [savingEnquiry, setSavingEnquiry] = useState(false);

  // Admissions state
  const [admissions, setAdmissions] =
    useState<AdmissionRecord[]>(initialAdmissions);

  // Contact Messages & Site Settings state
  const [contacts, setContacts] =
    useState<ContactMessageRecord[]>(initialContacts);
  const [settingsForm, setSettingsForm] =
    useState<SiteSettings>(initialSettings);
  const [savingSettings, setSavingSettings] = useState(false);

  function notify(type: "success" | "error", text: string) {
    setToast({ type, text });
  }

  function selectEnquiry(enq: EnquiryRecord) {
    setSelectedEnquiry(enq);
    setEnquiryStatusDraft(enq.status);
    setEnquiryNotesDraft(enq.admin_notes || "");
    setConfirmRoomType(enq.preferred_room_type || "Double Sharing");
    setRecordAdmission(true);
  }

  const filteredProperties = useMemo(() => {
    return properties.filter((p) => {
      if (propCatFilter !== "all" && p.category !== propCatFilter) return false;
      if (propStatusFilter === "published" && !p.is_published) return false;
      if (propStatusFilter === "draft" && p.is_published) return false;
      if (propSearch.trim()) {
        const q = propSearch.trim().toLowerCase();
        const hay = `${p.name} ${p.locality} ${p.nearby_university}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [properties, propCatFilter, propStatusFilter, propSearch]);

  const filteredEnquiries = useMemo(() => {
    return enquiries.filter((e) => {
      if (enquiryStatusFilter !== "all" && e.status !== enquiryStatusFilter) {
        return false;
      }
      if (enquiryPropFilter !== "all" && e.property_id !== enquiryPropFilter) {
        return false;
      }
      if (enquirySearch.trim()) {
        const q = enquirySearch.trim().toLowerCase();
        const hay =
          `${e.enquiry_code} ${e.student_name} ${e.phone} ${e.university} ${e.property_name_snapshot}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [enquiries, enquiryStatusFilter, enquiryPropFilter, enquirySearch]);

  async function togglePublishProperty(prop: AdminProperty) {
    setBusyPropertyId(prop.id);
    try {
      const res = await fetch(`/api/admin/properties/${prop.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_published: !prop.is_published }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify("error", data?.error || "Failed to update publish status.");
        return;
      }
      setProperties((prev) =>
        prev.map((item) => (item.id === prop.id ? data.property : item))
      );
      notify(
        "success",
        `${prop.name} is now ${!prop.is_published ? "published" : "unpublished"}.`
      );
      router.refresh();
    } finally {
      setBusyPropertyId(null);
    }
  }

  async function deleteProperty(prop: AdminProperty) {
    if (
      !window.confirm(
        `Permanently delete "${prop.name}" and its uploaded images?`
      )
    ) {
      return;
    }

    setBusyPropertyId(prop.id);
    try {
      const res = await fetch(`/api/admin/properties/${prop.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = await res.json();
        notify("error", data?.error || "Could not delete property.");
        return;
      }
      setProperties((prev) => prev.filter((item) => item.id !== prop.id));
      notify("success", `Deleted "${prop.name}".`);
      router.refresh();
    } finally {
      setBusyPropertyId(null);
    }
  }

  function updateDraftSeat(
    propertyId: string,
    roomId: string,
    seats: number | null
  ) {
    setAvailabilityDrafts((prev) => ({
      ...prev,
      [propertyId]: (prev[propertyId] || []).map((r) =>
        r.id === roomId ? { ...r, available_seats: seats } : r
      ),
    }));
  }

  async function saveQuickAvailability(propertyId: string) {
    setBusyPropertyId(propertyId);
    try {
      const rooms = availabilityDrafts[propertyId] || [];
      const res = await fetch(
        `/api/admin/properties/${propertyId}/availability`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            room_types: rooms.map((r, index) => ({
              id: r.id,
              room_type: r.room_type,
              available_seats: r.available_seats,
              total_capacity: r.total_capacity,
              description: r.description,
              sort_order: index,
            })),
          }),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        notify("error", data?.error || "Failed to update seats.");
        return;
      }
      setProperties((prev) =>
        prev.map((p) => (p.id === propertyId ? data.property : p))
      );
      notify(
        "success",
        `Updated seat availability for ${data.property.name}.`
      );
      router.refresh();
    } finally {
      setBusyPropertyId(null);
    }
  }

  async function saveEnquiryChanges(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedEnquiry) return;
    setSavingEnquiry(true);
    try {
      const res = await fetch(`/api/admin/enquiries/${selectedEnquiry.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: enquiryStatusDraft,
          admin_notes: enquiryNotesDraft,
          confirm_admission:
            enquiryStatusDraft === "admission_confirmed" &&
            recordAdmission &&
            selectedEnquiry.property_id
              ? {
                  room_type:
                    confirmRoomType || selectedEnquiry.preferred_room_type,
                }
              : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify("error", data?.error || "Could not update enquiry.");
        return;
      }

      setEnquiries((prev) =>
        prev.map((item) =>
          item.id === selectedEnquiry.id ? data.enquiry : item
        )
      );
      setSelectedEnquiry(data.enquiry);
      if (data.admission_record) {
        setAdmissions((prev) => {
          const exists = prev.some((a) => a.id === data.admission_record.id);
          const propName =
            properties.find((p) => p.id === data.admission_record.property_id)
              ?.name || selectedEnquiry.property_name_snapshot;
          const hydrated = {
            ...data.admission_record,
            property_name: propName,
          };
          return exists
            ? prev.map((a) => (a.id === hydrated.id ? hydrated : a))
            : [hydrated, ...prev];
        });
      }
      notify(
        "success",
        `Updated enquiry ${selectedEnquiry.enquiry_code} (${ENQUIRY_STATUS_META[enquiryStatusDraft].label}).`
      );
      router.refresh();
    } finally {
      setSavingEnquiry(false);
    }
  }

  async function updateAdmissionCommissionStatus(
    admissionId: string,
    commission_status: AdmissionRecord["commission_status"]
  ) {
    const res = await fetch(`/api/admin/admissions/${admissionId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ commission_status }),
    });
    const data = await res.json();
    if (!res.ok) {
      notify("error", data?.error || "Could not update admission record.");
      return;
    }
    setAdmissions((prev) =>
      prev.map((a) =>
        a.id === admissionId
          ? { ...a, commission_status: data.admission.commission_status }
          : a
      )
    );
    notify("success", "Admission fee status updated.");
  }

  async function updateContactStatus(
    contactId: string,
    status: ContactMessageStatus
  ) {
    const res = await fetch(`/api/admin/contacts/${contactId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const data = await res.json();
    if (!res.ok) {
      notify("error", data?.error || "Could not update message.");
      return;
    }
    setContacts((prev) =>
      prev.map((c) => (c.id === contactId ? data.contact : c))
    );
    notify("success", "Contact message status updated.");
  }

  async function saveSettings(e: React.FormEvent) {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settingsForm),
      });
      const data = await res.json();
      if (!res.ok) {
        notify("error", data?.error || "Could not save settings.");
        return;
      }
      setSettingsForm(data.settings);
      notify(
        "success",
        "Site settings saved! WhatsApp and contact details are updated across the website."
      );
      router.refresh();
    } finally {
      setSavingSettings(false);
    }
  }

  const tabs: Array<{ id: AdminTab; label: string; badge?: number }> = [
    { id: "overview", label: "Overview" },
    { id: "properties", label: "Properties", badge: properties.length },
    { id: "availability", label: "Seat Availability" },
    {
      id: "enquiries",
      label: "Enquiries",
      badge: enquiries.filter((e) => e.status === "new").length || undefined,
    },
    { id: "plans", label: "Owner Plans & Admissions" },
    {
      id: "settings",
      label: "Messages & Settings",
      badge: contacts.filter((c) => c.status === "new").length || undefined,
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 space-y-6">
      {/* Tabs Navigation */}
      <div className="flex flex-wrap gap-2 border-b border-[#DCE4EE] pb-3">
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-bold transition-colors ${
                active
                  ? "bg-[#172B4D] text-white"
                  : "bg-white border border-[#DCE4EE] text-[#4A5D7A] hover:text-[#172B4D]"
              }`}
            >
              {tab.label}
              {tab.badge !== undefined && (
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold ${
                    active
                      ? "bg-[#FFB547] text-[#172B4D]"
                      : "bg-[#F4F7FB] text-[#172B4D]"
                  }`}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {toast && (
        <div
          className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm font-medium ${
            toast.type === "success"
              ? "border-[#A7E5CE] bg-[#E9F8F2] text-[#126E4F]"
              : "border-[#F6B8B3] bg-[#FDECEC] text-[#9E2A1F]"
          }`}
        >
          <span>{toast.text}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="text-xs font-bold underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* TAB 1: OVERVIEW */}
      {activeTab === "overview" && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            <div className="rounded-xl border border-[#DCE4EE] bg-white p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#5C6F8C]">
                Total Properties
              </p>
              <p className="mt-2 font-heading text-2xl font-extrabold text-[#172B4D]">
                {properties.length}
              </p>
              <p className="mt-1 text-xs text-[#5C6F8C]">
                {properties.filter((p) => p.is_published).length} published
              </p>
            </div>

            <div className="rounded-xl border border-[#DCE4EE] bg-white p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#5C6F8C]">
                Boys PG Count
              </p>
              <p className="mt-2 font-heading text-2xl font-extrabold text-[#172B4D]">
                {properties.filter((p) => p.category === "boys").length}
              </p>
              <p className="mt-1 text-xs text-[#5C6F8C]">Boys category</p>
            </div>

            <div className="rounded-xl border border-[#DCE4EE] bg-white p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#5C6F8C]">
                Girls PG Count
              </p>
              <p className="mt-2 font-heading text-2xl font-extrabold text-[#172B4D]">
                {properties.filter((p) => p.category === "girls").length}
              </p>
              <p className="mt-1 text-xs text-[#5C6F8C]">Girls category</p>
            </div>

            <div className="rounded-xl border border-[#DCE4EE] bg-white p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#5C6F8C]">
                Total Enquiries
              </p>
              <p className="mt-2 font-heading text-2xl font-extrabold text-[#172B4D]">
                {enquiries.length}
              </p>
              <p className="mt-1 text-xs text-[#5C6F8C]">All time</p>
            </div>

            <div className="rounded-xl border border-[#FAD594] bg-[#FFF4E0] p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#8F5100]">
                New Enquiries
              </p>
              <p className="mt-2 font-heading text-2xl font-extrabold text-[#8F5100]">
                {enquiries.filter((e) => e.status === "new").length}
              </p>
              <p className="mt-1 text-xs text-[#8F5100]">Needs follow-up</p>
            </div>

            <div className="rounded-xl border border-[#A7E5CE] bg-[#E9F8F2] p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#126E4F]">
                Confirmed Admissions
              </p>
              <p className="mt-2 font-heading text-2xl font-extrabold text-[#126E4F]">
                {
                  enquiries.filter((e) => e.status === "admission_confirmed")
                    .length
                }
              </p>
              <p className="mt-1 text-xs text-[#126E4F]">
                Recorded admissions
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Latest Enquiries */}
            <div className="rounded-2xl border border-[#DCE4EE] bg-white p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-heading text-base font-bold text-[#172B4D]">
                  Recent Student Enquiries
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveTab("enquiries")}
                  className="text-xs font-bold text-[#172B4D] underline"
                >
                  Manage All
                </button>
              </div>
              {enquiries.length === 0 ? (
                <p className="text-sm text-[#5C6F8C]">
                  No student enquiries submitted yet.
                </p>
              ) : (
                <div className="divide-y divide-[#EDF2F7]">
                  {enquiries.slice(0, 5).map((enq) => (
                    <div
                      key={enq.id}
                      className="py-3 flex items-center justify-between gap-3"
                    >
                      <div>
                        <p className="text-sm font-bold text-[#172B4D]">
                          {enq.student_name}{" "}
                          <span className="font-mono text-xs font-normal text-[#5C6F8C]">
                            ({enq.enquiry_code})
                          </span>
                        </p>
                        <p className="text-xs text-[#4A5D7A]">
                          {enq.property_name_snapshot} ·{" "}
                          {enq.preferred_room_type}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          selectEnquiry(enq);
                          setActiveTab("enquiries");
                        }}
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                          ENQUIRY_STATUS_META[enq.status].badgeClass
                        }`}
                      >
                        {ENQUIRY_STATUS_META[enq.status].label}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Quick Actions & Inventory Health */}
            <div className="rounded-2xl border border-[#DCE4EE] bg-white p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-heading text-base font-bold text-[#172B4D]">
                  Quick Management Actions
                </h2>
                <span className="text-xs text-[#5C6F8C]">
                  {stats.planAProperties} Plan A · {stats.planBProperties} Plan B
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Link
                  href="/admin/properties/new"
                  className="flex items-center gap-3 rounded-xl border border-[#DCE4EE] bg-[#F4F7FB] p-4 hover:bg-[#E7EEF7]"
                >
                  <Plus className="h-5 w-5 text-[#172B4D]" />
                  <div>
                    <p className="text-sm font-bold text-[#172B4D]">
                      Add New PG Property
                    </p>
                    <p className="text-xs text-[#5C6F8C]">
                      Upload photos &amp; rooms
                    </p>
                  </div>
                </Link>

                <button
                  type="button"
                  onClick={() => setActiveTab("availability")}
                  className="flex items-center gap-3 rounded-xl border border-[#DCE4EE] bg-[#F4F7FB] p-4 text-left hover:bg-[#E7EEF7]"
                >
                  <BedDouble className="h-5 w-5 text-[#29B887]" />
                  <div>
                    <p className="text-sm font-bold text-[#172B4D]">
                      Update Seat Counts
                    </p>
                    <p className="text-xs text-[#5C6F8C]">
                      Fast daily availability sync
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab("plans")}
                  className="flex items-center gap-3 rounded-xl border border-[#DCE4EE] bg-[#F4F7FB] p-4 text-left hover:bg-[#E7EEF7]"
                >
                  <Briefcase className="h-5 w-5 text-[#172B4D]" />
                  <div>
                    <p className="text-sm font-bold text-[#172B4D]">
                      Plan A &amp; Plan B Ledger
                    </p>
                    <p className="text-xs text-[#5C6F8C]">
                      {admissions.length} tracked admissions
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab("settings")}
                  className="flex items-center gap-3 rounded-xl border border-[#DCE4EE] bg-[#F4F7FB] p-4 text-left hover:bg-[#E7EEF7]"
                >
                  <Settings className="h-5 w-5 text-[#172B4D]" />
                  <div>
                    <p className="text-sm font-bold text-[#172B4D]">
                      Edit WhatsApp &amp; Contact
                    </p>
                    <p className="text-xs text-[#5C6F8C]">
                      {contacts.filter((c) => c.status === "new").length} unread
                      messages
                    </p>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: PROPERTIES */}
      {activeTab === "properties" && (
        <div className="space-y-4">
          <div className="rounded-xl border border-[#DCE4EE] bg-white p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2.5 flex-1">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5C6F8C]" />
                <input
                  type="search"
                  value={propSearch}
                  onChange={(e) => setPropSearch(e.target.value)}
                  placeholder="Search properties..."
                  className="w-full rounded-lg border border-[#CBD5E1] pl-9 pr-3 py-2 text-sm text-[#172B4D]"
                />
              </div>

              <select
                value={propCatFilter}
                onChange={(e) =>
                  setPropCatFilter(e.target.value as "all" | "boys" | "girls")
                }
                className="rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#172B4D]"
              >
                <option value="all">All Categories</option>
                <option value="boys">Boys PG</option>
                <option value="girls">Girls PG</option>
              </select>

              <select
                value={propStatusFilter}
                onChange={(e) =>
                  setPropStatusFilter(
                    e.target.value as "all" | "published" | "draft"
                  )
                }
                className="rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#172B4D]"
              >
                <option value="all">All Statuses</option>
                <option value="published">Published</option>
                <option value="draft">Draft / Unpublished</option>
              </select>
            </div>

            <Link
              href="/admin/properties/new"
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#FFB547] px-4 py-2 text-xs font-bold text-[#172B4D] hover:bg-[#F5A32B]"
            >
              <Plus className="h-4 w-4" />
              Add New PG
            </Link>
          </div>

          {filteredProperties.length === 0 ? (
            <div className="rounded-xl border border-[#DCE4EE] bg-white p-10 text-center space-y-3">
              <Building2 className="mx-auto h-8 w-8 text-[#5C6F8C]" />
              <h3 className="font-heading text-lg font-bold text-[#172B4D]">
                No properties found
              </h3>
              <p className="text-sm text-[#4A5D7A]">
                Add your first Boys PG or Girls PG listing to start receiving
                student enquiries.
              </p>
              <Link
                href="/admin/properties/new"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#FFB547] px-4 py-2 text-xs font-bold text-[#172B4D]"
              >
                <Plus className="h-4 w-4" />
                Add First PG Property
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredProperties.map((prop) => {
                const avail = computePropertyAvailability(prop.room_types);
                const busy = busyPropertyId === prop.id;
                const cover = prop.images[0];
                return (
                  <div
                    key={prop.id}
                    className="rounded-xl border border-[#DCE4EE] bg-white p-4 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between"
                  >
                    <div className="flex items-start gap-4">
                      <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-lg border border-[#DCE4EE] bg-[#F4F7FB]">
                        {cover ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={cover.image_url}
                            alt={prop.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-[11px] text-[#5C6F8C]">
                            No photo
                          </div>
                        )}
                      </div>

                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded bg-[#172B4D] px-2 py-0.5 text-[11px] font-bold text-white">
                            {prop.category === "boys" ? "Boys PG" : "Girls PG"}
                          </span>
                          <span
                            className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${avail.badgeClass}`}
                          >
                            {avail.label}
                          </span>
                          <span className="rounded bg-[#F4F7FB] border border-[#DCE4EE] px-2 py-0.5 text-[11px] font-medium text-[#4A5D7A]">
                            {
                              OWNER_PLAN_META[
                                prop.owner_details?.plan_type || "unassigned"
                              ].shortLabel
                            }
                          </span>
                        </div>

                        <h3 className="font-heading text-base font-bold text-[#172B4D]">
                          {prop.name}
                        </h3>
                        <p className="text-xs text-[#4A5D7A]">
                          {prop.locality} · {prop.nearby_university} · Updated{" "}
                          {formatUpdatedDate(prop.availability_updated_at)}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => togglePublishProperty(prop)}
                        className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold ${
                          prop.is_published
                            ? "border-[#A7E5CE] bg-[#E9F8F2] text-[#126E4F]"
                            : "border-[#CBD5E1] bg-[#F4F7FB] text-[#475569]"
                        }`}
                      >
                        {prop.is_published ? (
                          <>
                            <Eye className="h-3.5 w-3.5" />
                            Published
                          </>
                        ) : (
                          <>
                            <EyeOff className="h-3.5 w-3.5" />
                            Draft
                          </>
                        )}
                      </button>

                      {prop.is_published && (
                        <Link
                          href={`/pg/${prop.slug}`}
                          target="_blank"
                          className="inline-flex items-center gap-1 rounded-lg border border-[#DCE4EE] bg-white px-3 py-1.5 text-xs font-bold text-[#172B4D] hover:bg-[#F4F7FB]"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          View
                        </Link>
                      )}

                      <Link
                        href={`/admin/properties/${prop.id}`}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#172B4D] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#0F1D36]"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        Edit
                      </Link>

                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => deleteProperty(prop)}
                        aria-label={`Delete ${prop.name}`}
                        className="inline-flex items-center rounded-lg border border-[#F6B8B3] bg-[#FDECEC] p-1.5 text-[#9E2A1F] hover:bg-[#fbd9d7]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: QUICK SEAT AVAILABILITY MANAGER */}
      {activeTab === "availability" && (
        <div className="space-y-4">
          <div className="rounded-xl border border-[#DCE4EE] bg-white p-5">
            <h2 className="font-heading text-lg font-bold text-[#172B4D]">
              Quick Seat Availability Manager
            </h2>
            <p className="text-xs text-[#5C6F8C] mt-1">
              Update seat counts per room sharing option. Saving updates the
              public property page and refreshes its Last Updated date
              immediately.
            </p>
          </div>

          {properties.length === 0 ? (
            <div className="rounded-xl border border-[#DCE4EE] bg-white p-8 text-center text-sm text-[#5C6F8C]">
              Add properties first to manage seat availability.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {properties.map((prop) => {
                const draftRooms = availabilityDrafts[prop.id] || [];
                const savingThis = busyPropertyId === prop.id;
                return (
                  <div
                    key={prop.id}
                    className="rounded-xl border border-[#DCE4EE] bg-white p-5 space-y-4"
                  >
                    <div className="flex items-start justify-between gap-3 border-b border-[#EDF2F7] pb-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="rounded bg-[#172B4D] px-2 py-0.5 text-[10px] font-bold text-white">
                            {prop.category === "boys" ? "Boys PG" : "Girls PG"}
                          </span>
                          <span className="text-[11px] text-[#5C6F8C]">
                            Last updated:{" "}
                            {formatUpdatedDate(prop.availability_updated_at)}
                          </span>
                        </div>
                        <h3 className="mt-1 font-heading text-base font-bold text-[#172B4D]">
                          {prop.name}
                        </h3>
                      </div>

                      <button
                        type="button"
                        disabled={savingThis}
                        onClick={() => saveQuickAvailability(prop.id)}
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#FFB547] px-3.5 py-1.5 text-xs font-bold text-[#172B4D] hover:bg-[#F5A32B] disabled:opacity-60"
                      >
                        {savingThis ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Save className="h-3.5 w-3.5" />
                        )}
                        Save Seats
                      </button>
                    </div>

                    {draftRooms.length === 0 ? (
                      <p className="text-xs text-[#5C6F8C]">
                        No room types added yet.{" "}
                        <Link
                          href={`/admin/properties/${prop.id}`}
                          className="font-bold text-[#172B4D] underline"
                        >
                          Edit property to add room types
                        </Link>
                        .
                      </p>
                    ) : (
                      <div className="space-y-2.5">
                        {draftRooms.map((room) => {
                          const isUnknown = room.available_seats === null;
                          return (
                            <div
                              key={room.id}
                              className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#EDF2F7] bg-[#F4F7FB] px-3 py-2.5"
                            >
                              <span className="text-sm font-bold text-[#172B4D]">
                                {room.room_type}
                              </span>

                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  disabled={isUnknown || (room.available_seats ?? 0) <= 0}
                                  onClick={() =>
                                    updateDraftSeat(
                                      prop.id,
                                      room.id,
                                      Math.max(0, (room.available_seats ?? 0) - 1)
                                    )
                                  }
                                  className="h-7 w-7 rounded border border-[#CBD5E1] bg-white font-bold text-[#172B4D] disabled:opacity-40"
                                >
                                  −
                                </button>
                                <input
                                  type="number"
                                  min={0}
                                  disabled={isUnknown}
                                  value={
                                    isUnknown ? "" : String(room.available_seats)
                                  }
                                  onChange={(e) =>
                                    updateDraftSeat(
                                      prop.id,
                                      room.id,
                                      e.target.value === ""
                                        ? 0
                                        : Math.max(0, Number(e.target.value))
                                    )
                                  }
                                  placeholder="?"
                                  className="w-14 rounded border border-[#CBD5E1] bg-white px-2 py-1 text-center text-sm font-bold text-[#172B4D] disabled:bg-[#E2E8F0]"
                                />
                                <button
                                  type="button"
                                  disabled={isUnknown}
                                  onClick={() =>
                                    updateDraftSeat(
                                      prop.id,
                                      room.id,
                                      (room.available_seats ?? 0) + 1
                                    )
                                  }
                                  className="h-7 w-7 rounded border border-[#CBD5E1] bg-white font-bold text-[#172B4D] disabled:opacity-40"
                                >
                                  +
                                </button>

                                <label className="ml-2 inline-flex items-center gap-1 text-xs font-medium text-[#4A5D7A] cursor-pointer">
                                  <input
                                    type="checkbox"
                                    checked={isUnknown}
                                    onChange={(e) =>
                                      updateDraftSeat(
                                        prop.id,
                                        room.id,
                                        e.target.checked ? null : 0
                                      )
                                    }
                                  />
                                  Unknown
                                </label>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: ENQUIRIES */}
      {activeTab === "enquiries" && (
        <div className="space-y-4">
          <div className="rounded-xl border border-[#DCE4EE] bg-white p-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5C6F8C]" />
              <input
                type="search"
                value={enquirySearch}
                onChange={(e) => setEnquirySearch(e.target.value)}
                placeholder="Search Enquiry ID, name, phone..."
                className="w-full rounded-lg border border-[#CBD5E1] pl-9 pr-3 py-2 text-sm text-[#172B4D]"
              />
            </div>

            <select
              value={enquiryPropFilter}
              onChange={(e) => setEnquiryPropFilter(e.target.value)}
              className="rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#172B4D]"
            >
              <option value="all">All Properties</option>
              {properties.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>

            <select
              value={enquiryStatusFilter}
              onChange={(e) => setEnquiryStatusFilter(e.target.value)}
              className="rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#172B4D]"
            >
              <option value="all">All Statuses</option>
              {Object.entries(ENQUIRY_STATUS_META).map(([key, meta]) => (
                <option key={key} value={key}>
                  {meta.label}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7 space-y-2.5">
              {filteredEnquiries.length === 0 ? (
                <div className="rounded-xl border border-[#DCE4EE] bg-white p-10 text-center space-y-2">
                  <Inbox className="mx-auto h-7 w-7 text-[#5C6F8C]" />
                  <p className="text-sm font-semibold text-[#172B4D]">
                    No enquiries match the current filters
                  </p>
                </div>
              ) : (
                filteredEnquiries.map((enq) => {
                  const selected = selectedEnquiry?.id === enq.id;
                  return (
                    <button
                      key={enq.id}
                      type="button"
                      onClick={() => selectEnquiry(enq)}
                      className={`w-full text-left rounded-xl border p-4 transition-colors ${
                        selected
                          ? "border-[#172B4D] bg-white ring-2 ring-[#FFB547]/50"
                          : "border-[#DCE4EE] bg-white hover:bg-[#F8FAFC]"
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-xs font-bold text-[#172B4D]">
                          {enq.enquiry_code}
                        </span>
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                            ENQUIRY_STATUS_META[enq.status].badgeClass
                          }`}
                        >
                          {ENQUIRY_STATUS_META[enq.status].label}
                        </span>
                      </div>
                      <p className="mt-1.5 text-sm font-bold text-[#172B4D]">
                        {enq.student_name} ·{" "}
                        <span className="font-normal text-[#4A5D7A]">
                          {enq.phone}
                        </span>
                      </p>
                      <p className="mt-1 text-xs text-[#5C6F8C]">
                        {enq.property_name_snapshot} ·{" "}
                        {enq.preferred_room_type} ·{" "}
                        {formatUpdatedDate(enq.created_at)}
                      </p>
                    </button>
                  );
                })
              )}
            </div>

            <div className="lg:col-span-5">
              {selectedEnquiry ? (
                <form
                  onSubmit={saveEnquiryChanges}
                  className="sticky top-22 rounded-2xl border border-[#DCE4EE] bg-white p-5 space-y-4"
                >
                  <div className="border-b border-[#EDF2F7] pb-3">
                    <p className="font-mono text-xs font-bold text-[#29B887]">
                      {selectedEnquiry.enquiry_code}
                    </p>
                    <h3 className="mt-0.5 font-heading text-lg font-extrabold text-[#172B4D]">
                      {selectedEnquiry.student_name}
                    </h3>
                    <p className="text-xs text-[#5C6F8C]">
                      Submitted {formatUpdatedDate(selectedEnquiry.created_at)}
                    </p>
                  </div>

                  <div className="rounded-xl bg-[#F4F7FB] border border-[#DCE4EE] p-3.5 space-y-2 text-xs text-[#172B4D]">
                    <p>
                      <strong>Phone:</strong>{" "}
                      <a
                        href={`tel:${selectedEnquiry.phone}`}
                        className="underline font-semibold"
                      >
                        {selectedEnquiry.phone}
                      </a>
                    </p>
                    {selectedEnquiry.email && (
                      <p>
                        <strong>Email:</strong> {selectedEnquiry.email}
                      </p>
                    )}
                    <p>
                      <strong>University:</strong> {selectedEnquiry.university}
                    </p>
                    <p>
                      <strong>Property:</strong>{" "}
                      {selectedEnquiry.property_name_snapshot}
                    </p>
                    <p>
                      <strong>Preferred Room:</strong>{" "}
                      {selectedEnquiry.preferred_room_type}
                    </p>
                    {selectedEnquiry.message && (
                      <p className="pt-1 border-t border-[#DCE4EE] text-[#4A5D7A]">
                        <strong>Message:</strong> {selectedEnquiry.message}
                      </p>
                    )}
                  </div>

                  <a
                    href={`https://wa.me/${selectedEnquiry.phone.replace(/\D/g, "").length === 10 ? "91" + selectedEnquiry.phone.replace(/\D/g, "") : selectedEnquiry.phone.replace(/\D/g, "")}?text=${encodeURIComponent(`Hello ${selectedEnquiry.student_name}, regarding your pgonline enquiry ${selectedEnquiry.enquiry_code} for ${selectedEnquiry.property_name_snapshot}...`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[#29B887] bg-[#E9F8F2] px-3 py-2 text-xs font-bold text-[#126E4F]"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Message Student on WhatsApp
                  </a>

                  <div>
                    <label className="block text-xs font-bold text-[#172B4D] mb-1">
                      Enquiry Status
                    </label>
                    <select
                      value={enquiryStatusDraft}
                      onChange={(e) =>
                        setEnquiryStatusDraft(e.target.value as EnquiryStatus)
                      }
                      className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm font-semibold text-[#172B4D]"
                    >
                      {Object.entries(ENQUIRY_STATUS_META).map(
                        ([key, meta]) => (
                          <option key={key} value={key}>
                            {meta.label}
                          </option>
                        )
                      )}
                    </select>
                  </div>

                  {enquiryStatusDraft === "admission_confirmed" &&
                    selectedEnquiry.property_id && (
                      <div className="rounded-xl border border-[#A7E5CE] bg-[#E9F8F2] p-3.5 space-y-2.5">
                        <label className="flex items-center gap-2 text-xs font-bold text-[#126E4F] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={recordAdmission}
                            onChange={(e) =>
                              setRecordAdmission(e.target.checked)
                            }
                          />
                          Record admission in Owner Plan Ledger
                        </label>
                        {recordAdmission && (
                          <div>
                            <label className="block text-[11px] font-semibold text-[#172B4D] mb-1">
                              Confirmed Room Type
                            </label>
                            <input
                              type="text"
                              value={confirmRoomType}
                              onChange={(e) =>
                                setConfirmRoomType(e.target.value)
                              }
                              className="w-full rounded border border-[#A7E5CE] bg-white px-2.5 py-1.5 text-xs text-[#172B4D]"
                            />
                          </div>
                        )}
                      </div>
                    )}

                  <div>
                    <label className="block text-xs font-bold text-[#172B4D] mb-1">
                      Internal Admin Notes
                    </label>
                    <textarea
                      rows={3}
                      value={enquiryNotesDraft}
                      onChange={(e) => setEnquiryNotesDraft(e.target.value)}
                      placeholder="Call notes, visit schedule date, owner coordination..."
                      className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#172B4D]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={savingEnquiry}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#FFB547] px-4 py-2.5 text-sm font-bold text-[#172B4D] hover:bg-[#F5A32B] disabled:opacity-60"
                  >
                    {savingEnquiry ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <CheckCircle2 className="h-4 w-4" />
                    )}
                    Update Enquiry
                  </button>
                </form>
              ) : (
                <div className="rounded-2xl border border-[#DCE4EE] bg-white p-8 text-center text-sm text-[#5C6F8C]">
                  Select an enquiry from the list to view contact details and
                  update its status.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: OWNER PLANS & ADMISSION TRACKING (ADMIN ONLY) */}
      {activeTab === "plans" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-[#DCE4EE] bg-white p-5 space-y-2">
              <span className="inline-flex rounded bg-[#EAF2FF] px-2.5 py-0.5 text-xs font-bold text-[#172B4D]">
                Plan A — Annual Listing
              </span>
              <h3 className="font-heading text-lg font-extrabold text-[#172B4D]">
                ₹3,499 / year one-time listing fee
              </h3>
              <p className="text-xs text-[#4A5D7A]">
                Zero admission commission during the paid 12-month period.
                Currently active on{" "}
                <strong>
                  {
                    properties.filter(
                      (p) => p.owner_details?.plan_type === "plan_a_annual"
                    ).length
                  }
                </strong>{" "}
                properties.
              </p>
            </div>

            <div className="rounded-2xl border border-[#DCE4EE] bg-white p-5 space-y-2">
              <span className="inline-flex rounded bg-[#E9F8F2] px-2.5 py-0.5 text-xs font-bold text-[#126E4F]">
                Plan B — Pay Per Admission
              </span>
              <h3 className="font-heading text-lg font-extrabold text-[#172B4D]">
                Free onboarding · ₹1,000 per confirmed admission
              </h3>
              <p className="text-xs text-[#4A5D7A]">
                One-time fee per successful student admission. No recurring
                commission on renewals. Currently used by{" "}
                <strong>
                  {
                    properties.filter(
                      (p) => p.owner_details?.plan_type === "plan_b_admission"
                    ).length
                  }
                </strong>{" "}
                properties.
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-[#DCE4EE] bg-white p-5 space-y-4">
            <h2 className="font-heading text-lg font-bold text-[#172B4D]">
              Recorded Student Admissions
            </h2>

            {admissions.length === 0 ? (
              <p className="text-sm text-[#5C6F8C]">
                No admission confirmations recorded yet. Mark an enquiry as
                &ldquo;Admission confirmed&rdquo; in the Enquiries tab to track
                Plan A / Plan B admissions here.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[#DCE4EE] text-[#5C6F8C] uppercase">
                    <tr>
                      <th className="py-2.5 pr-4">Student</th>
                      <th className="py-2.5 pr-4">Property</th>
                      <th className="py-2.5 pr-4">Room</th>
                      <th className="py-2.5 pr-4">Owner Plan</th>
                      <th className="py-2.5 pr-4">One-Time Fee</th>
                      <th className="py-2.5">Settlement Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EDF2F7]">
                    {admissions.map((adm) => (
                      <tr key={adm.id}>
                        <td className="py-3 pr-4 font-semibold text-[#172B4D]">
                          {adm.student_name}
                          <div className="font-normal text-[#5C6F8C]">
                            {adm.student_phone}
                          </div>
                        </td>
                        <td className="py-3 pr-4 text-[#172B4D]">
                          {adm.property_name}
                        </td>
                        <td className="py-3 pr-4 text-[#4A5D7A]">
                          {adm.room_type}
                        </td>
                        <td className="py-3 pr-4 text-[#4A5D7A]">
                          {
                            OWNER_PLAN_META[adm.owner_plan_at_admission]
                              .shortLabel
                          }
                        </td>
                        <td className="py-3 pr-4 font-bold text-[#172B4D]">
                          ₹{adm.commission_applicable_inr}
                        </td>
                        <td className="py-3">
                          <select
                            value={adm.commission_status}
                            onChange={(e) =>
                              updateAdmissionCommissionStatus(
                                adm.id,
                                e.target.value as AdmissionRecord["commission_status"]
                              )
                            }
                            className="rounded border border-[#CBD5E1] bg-white px-2 py-1 text-xs font-semibold text-[#172B4D]"
                          >
                            <option value="not_applicable">
                              Not Applicable
                            </option>
                            <option value="pending">Pending</option>
                            <option value="paid">Paid</option>
                            <option value="waived">Waived</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 6: CONTACT MESSAGES & SITE SETTINGS */}
      {activeTab === "settings" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-6 rounded-2xl border border-[#DCE4EE] bg-white p-5 sm:p-6 space-y-4">
            <h2 className="font-heading text-lg font-bold text-[#172B4D]">
              Business &amp; WhatsApp Settings
            </h2>
            <p className="text-xs text-[#5C6F8C]">
              Updating these fields updates the WhatsApp enquiry links, Contact
              page, Footer, Privacy Policy, and Terms of Service.
            </p>

            <form onSubmit={saveSettings} className="space-y-3.5">
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#172B4D] mb-1">
                    Brand Name
                  </label>
                  <input
                    type="text"
                    required
                    value={settingsForm.brand_name}
                    onChange={(e) =>
                      setSettingsForm((s) => ({
                        ...s,
                        brand_name: e.target.value,
                      }))
                    }
                    className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#172B4D]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#172B4D] mb-1">
                    Business WhatsApp Number (with 91)
                  </label>
                  <input
                    type="text"
                    required
                    value={settingsForm.whatsapp_number}
                    onChange={(e) =>
                      setSettingsForm((s) => ({
                        ...s,
                        whatsapp_number: e.target.value,
                      }))
                    }
                    placeholder="919876543210"
                    className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#172B4D]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#172B4D] mb-1">
                  Tagline
                </label>
                <input
                  type="text"
                  required
                  value={settingsForm.tagline}
                  onChange={(e) =>
                    setSettingsForm((s) => ({ ...s, tagline: e.target.value }))
                  }
                  className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#172B4D]"
                />
              </div>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#172B4D] mb-1">
                    Contact Email
                  </label>
                  <input
                    type="email"
                    required
                    value={settingsForm.contact_email}
                    onChange={(e) =>
                      setSettingsForm((s) => ({
                        ...s,
                        contact_email: e.target.value,
                      }))
                    }
                    className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#172B4D]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#172B4D] mb-1">
                    Support Phone Display
                  </label>
                  <input
                    type="text"
                    required
                    value={settingsForm.support_phone}
                    onChange={(e) =>
                      setSettingsForm((s) => ({
                        ...s,
                        support_phone: e.target.value,
                      }))
                    }
                    className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#172B4D]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#172B4D] mb-1">
                  Legal Business Name (shown in Policy pages)
                </label>
                <input
                  type="text"
                  required
                  value={settingsForm.business_legal_name}
                  onChange={(e) =>
                    setSettingsForm((s) => ({
                      ...s,
                      business_legal_name: e.target.value,
                    }))
                  }
                  className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#172B4D]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#172B4D] mb-1">
                  Business Address
                </label>
                <input
                  type="text"
                  required
                  value={settingsForm.business_address}
                  onChange={(e) =>
                    setSettingsForm((s) => ({
                      ...s,
                      business_address: e.target.value,
                    }))
                  }
                  className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#172B4D]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#172B4D] mb-1">
                  Support Hours
                </label>
                <input
                  type="text"
                  required
                  value={settingsForm.office_hours}
                  onChange={(e) =>
                    setSettingsForm((s) => ({
                      ...s,
                      office_hours: e.target.value,
                    }))
                  }
                  className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#172B4D]"
                />
              </div>

              <button
                type="submit"
                disabled={savingSettings}
                className="inline-flex items-center gap-2 rounded-lg bg-[#FFB547] px-5 py-2.5 text-sm font-bold text-[#172B4D] hover:bg-[#F5A32B]"
              >
                {savingSettings ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                Save Site Settings
              </button>
            </form>
          </div>

          <div className="lg:col-span-6 rounded-2xl border border-[#DCE4EE] bg-white p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Mail className="h-5 w-5 text-[#172B4D]" />
              <h2 className="font-heading text-lg font-bold text-[#172B4D]">
                Contact Form Messages
              </h2>
            </div>

            {contacts.length === 0 ? (
              <p className="text-sm text-[#5C6F8C]">
                No messages submitted through the /contact page yet.
              </p>
            ) : (
              <div className="space-y-3">
                {contacts.map((msg) => (
                  <div
                    key={msg.id}
                    className="rounded-xl border border-[#DCE4EE] bg-[#F4F7FB] p-4 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-[#172B4D]">
                        {msg.reference_code} ·{" "}
                        {msg.topic.replace("_", " ").toUpperCase()}
                      </span>
                      <select
                        value={msg.status}
                        onChange={(e) =>
                          updateContactStatus(
                            msg.id,
                            e.target.value as ContactMessageStatus
                          )
                        }
                        className="rounded border border-[#CBD5E1] bg-white px-2 py-1 text-xs font-bold text-[#172B4D]"
                      >
                        <option value="new">New</option>
                        <option value="reviewed">Reviewed</option>
                        <option value="resolved">Resolved</option>
                      </select>
                    </div>
                    <p className="text-sm font-bold text-[#172B4D]">
                      {msg.name} ·{" "}
                      <span className="font-normal text-[#4A5D7A]">
                        {msg.phone}
                      </span>
                      {msg.email ? ` · ${msg.email}` : ""}
                    </p>
                    <p className="text-xs text-[#4A5D7A]">{msg.message}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
