import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

const mockConfigState = {
  configured: true,
};

const mockAdminSessionState: {
  status: "unconfigured" | "unauthenticated" | "forbidden" | "authorized";
} = {
  status: "authorized",
};

const mockRpc = vi.fn();
const mockStorageUpload = vi.fn();
const mockStorageRemove = vi.fn();
const mockStorageGetPublicUrl = vi.fn();

function createMockSupabaseClient() {
  const insertedCalls: Array<{ table: string; payload: unknown }> = [];
  const upsertedCalls: Array<{ table: string; payload: unknown }> = [];
  const updatedCalls: Array<{ table: string; payload: unknown }> = [];

  const mockSingleProperty = {
    id: "11111111-1111-4111-8111-111111111111",
    name: "Azara Scholar Boys PG",
    slug: "azara-scholar-boys-pg",
    category: "boys",
    description: "Near GCU gate",
    address: "Hathkhowapara, Azara",
    locality: "Azara, Guwahati",
    nearby_university: "GCU Guwahati",
    distance_from_university: "400 m",
    secondary_university: null,
    distance_from_secondary: null,
    google_maps_url: null,
    latitude: null,
    longitude: null,
    amenities: ["Wi-Fi"],
    rules: ["Gate 10 PM"],
    facilities_notes: "",
    is_featured: true,
    is_published: true,
    availability_updated_at: "2026-11-29T10:00:00.000Z",
    created_at: "2026-11-29T10:00:00.000Z",
    updated_at: "2026-11-29T10:00:00.000Z",
    property_room_types: [],
    property_images: [],
    property_owner_details: {
      property_id: "11111111-1111-4111-8111-111111111111",
      owner_name: "Rajesh",
      owner_phone: "9876543210",
      owner_email: "",
      plan_type: "plan_b_admission",
      plan_status: "active",
      plan_start_date: null,
      plan_end_date: null,
      annual_fee_inr: 0,
      admission_fee_inr: 1000,
      annual_fee_paid: false,
      internal_notes: "",
    },
  };

  const mockEnquiry = {
    id: "22222222-2222-4222-8222-222222222222",
    enquiry_code: "PG9-2611-1001",
    property_id: "11111111-1111-4111-8111-111111111111",
    property_name_snapshot: "Azara Scholar Boys PG",
    student_name: "Ankur Das",
    phone: "9876543210",
    email: "",
    university: "GCU Guwahati",
    preferred_room_type: "Double Sharing",
    message: "Can I visit tomorrow?",
    status: "new",
    admin_notes: "",
    created_at: "2026-11-29T10:00:00.000Z",
    updated_at: "2026-11-29T10:00:00.000Z",
  };

  return {
    _insertedCalls: insertedCalls,
    _upsertedCalls: upsertedCalls,
    _updatedCalls: updatedCalls,
    rpc: mockRpc,
    storage: {
      from: () => ({
        upload: mockStorageUpload,
        remove: mockStorageRemove,
        getPublicUrl: mockStorageGetPublicUrl,
      }),
    },
    from(table: string) {
      return {
        select() {
          return {
            eq(_col: string, val: string) {
              return {
                maybeSingle: async () => {
                  if (table === "properties") {
                    return { data: mockSingleProperty, error: null };
                  }
                  if (table === "enquiries") {
                    return { data: mockEnquiry, error: null };
                  }
                  if (table === "property_owner_details") {
                    return {
                      data: { plan_type: "plan_b_admission" },
                      error: null,
                    };
                  }
                  return { data: null, error: null };
                },
                single: async () => ({
                  data:
                    table === "properties"
                      ? { id: val, slug: "azara-scholar-boys-pg" }
                      : mockEnquiry,
                  error: null,
                }),
              };
            },
            order: async () => ({ data: [], error: null }),
          };
        },
        insert(payload: unknown) {
          insertedCalls.push({ table, payload });
          return {
            select() {
              return {
                single: async () => ({
                  data: {
                    id: "11111111-1111-4111-8111-111111111111",
                    slug: "azara-scholar-boys-pg",
                  },
                  error: null,
                }),
              };
            },
          };
        },
        upsert(payload: unknown) {
          upsertedCalls.push({ table, payload });
          return {
            select() {
              return {
                single: async () => ({
                  data: {
                    id: "33333333-3333-4333-8333-333333333333",
                    ...(typeof payload === "object" && payload ? payload : {}),
                  },
                  error: null,
                }),
              };
            },
          };
        },
        update(payload: unknown) {
          updatedCalls.push({ table, payload });
          return {
            eq() {
              return {
                select() {
                  return {
                    single: async () => ({
                      data: {
                        ...mockEnquiry,
                        ...(typeof payload === "object" && payload
                          ? payload
                          : {}),
                      },
                      error: null,
                    }),
                  };
                },
              };
            },
          };
        },
        delete() {
          return {
            eq: async () => ({ error: null }),
          };
        },
      };
    },
  };
}

let activeMockClient = createMockSupabaseClient();

vi.mock("@/lib/supabase/config", () => ({
  isSupabaseConfigured: () => mockConfigState.configured,
  isDevSampleMode: () => false,
  getSupabaseEnv: () =>
    mockConfigState.configured
      ? { url: "https://demo.supabase.co", anonKey: "demo-anon" }
      : { url: null, anonKey: null },
}));

vi.mock("@/lib/supabase/server", () => ({
  createSupabaseServerClient: async () =>
    mockConfigState.configured ? activeMockClient : null,
  getAdminSession: async () => {
    if (!mockConfigState.configured || mockAdminSessionState.status === "unconfigured") {
      return { status: "unconfigured", supabase: null, user: null, adminRecord: null };
    }
    if (mockAdminSessionState.status === "unauthenticated") {
      return { status: "unauthenticated", supabase: activeMockClient, user: null, adminRecord: null };
    }
    if (mockAdminSessionState.status === "forbidden") {
      return {
        status: "forbidden",
        supabase: activeMockClient,
        user: { id: "non-admin-uid", email: "student@example.com" },
        adminRecord: null,
      };
    }
    return {
      status: "authorized",
      supabase: activeMockClient,
      user: { id: "admin-uid", email: "admin@pgonline.in" },
      adminRecord: {
        user_id: "admin-uid",
        email: "admin@pgonline.in",
        full_name: "pgonline Admin",
      },
    };
  },
}));

describe("API Route Security, Enquiry, Contact, Upload & Admin Flows", () => {
  beforeEach(() => {
    mockConfigState.configured = true;
    mockAdminSessionState.status = "authorized";
    activeMockClient = createMockSupabaseClient();
    mockRpc.mockReset();
    mockStorageUpload.mockReset();
    mockStorageRemove.mockReset();
    mockStorageGetPublicUrl.mockReset();
  });

  it("POST /api/enquiries returns 503 honestly when Supabase is unconfigured", async () => {
    mockConfigState.configured = false;
    const { POST } = await import("@/app/api/enquiries/route");

    const req = new Request("http://localhost/api/enquiries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        student_name: "Rohan Kalita",
        phone: "9876543210",
        university: "GCU Guwahati",
        preferred_room_type: "Single Sharing",
      }),
    });

    const res = await POST(req);
    const json = await res.json();
    expect(res.status).toBe(503);
    expect(json.code).toBe("SUPABASE_NOT_CONFIGURED");
  });

  it("POST /api/enquiries validates inputs and returns generated enquiry_code", async () => {
    mockRpc.mockResolvedValueOnce({
      data: [
        {
          enquiry_id: "eq-1",
          enquiry_code: "PG9-2611-1042",
          created_at: "2026-11-29T12:00:00Z",
        },
      ],
      error: null,
    });

    const { POST } = await import("@/app/api/enquiries/route");
    const req = new Request("http://localhost/api/enquiries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        student_name: "Rohan Kalita",
        phone: "+91 98765 43210",
        email: "",
        university: "Girijananda Chowdhury University (GCU), Guwahati",
        preferred_room_type: "Double Sharing",
        message: "Looking for next week.",
      }),
    });

    const res = await POST(req);
    const json = await res.json();
    expect(res.status).toBe(201);
    expect(json.enquiry_code).toBe("PG9-2611-1042");
    expect(mockRpc).toHaveBeenCalledWith(
      "submit_student_enquiry",
      expect.objectContaining({
        p_student_name: "Rohan Kalita",
        p_preferred_room_type: "Double Sharing",
      })
    );
  });

  it("POST /api/contact submits contact message and returns reference_code", async () => {
    mockRpc.mockResolvedValueOnce({
      data: [
        {
          message_id: "msg-1",
          reference_code: "MSG-2611-1002",
          created_at: "2026-11-29T12:00:00Z",
        },
      ],
      error: null,
    });

    const { POST } = await import("@/app/api/contact/route");
    const req = new Request("http://localhost/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Bikash",
        phone: "9876543210",
        email: "bikash@example.com",
        topic: "owner_listing",
        message: "Would like to onboard our Boys PG near ADBU.",
      }),
    });

    const res = await POST(req);
    const json = await res.json();
    expect(res.status).toBe(201);
    expect(json.reference_code).toBe("MSG-2611-1002");
  });

  it("rejects unauthenticated and non-admin requests across admin endpoints", async () => {
    const { POST: postProperty } = await import("@/app/api/admin/properties/route");
    const { PUT: putSettings } = await import("@/app/api/admin/settings/route");

    mockAdminSessionState.status = "unauthenticated";
    const r1 = await postProperty(
      new Request("http://localhost/api/admin/properties", {
        method: "POST",
        body: "{}",
      })
    );
    expect(r1.status).toBe(401);

    mockAdminSessionState.status = "forbidden";
    const r2 = await putSettings(
      new Request("http://localhost/api/admin/settings", {
        method: "PUT",
        body: "{}",
      })
    );
    expect(r2.status).toBe(403);
  });

  it("POST /api/admin/properties creates property, rooms, images, and Plan B owner record", async () => {
    const { POST } = await import("@/app/api/admin/properties/route");
    const req = new Request("http://localhost/api/admin/properties", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Azara Scholar Boys PG",
        slug: "azara-scholar-boys-pg",
        category: "boys",
        address: "Hathkhowapara, Azara, Guwahati",
        nearby_university: "Girijananda Chowdhury University (GCU), Guwahati",
        room_types: [
          {
            room_type: "Single Sharing",
            available_seats: 3,
            total_capacity: 6,
            description: "Desk & bed",
            sort_order: 0,
          },
        ],
        images: [
          {
            storage_path: "azara/photo1.jpg",
            image_url:
              "https://demo.supabase.co/storage/v1/object/public/property-images/azara/photo1.jpg",
            alt_text: "Front view",
            is_cover: true,
            sort_order: 0,
          },
        ],
        owner_details: {
          owner_name: "Rajesh",
          owner_phone: "9876543210",
          plan_type: "plan_b_admission",
          plan_status: "active",
        },
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(201);
    const ownerUpsert = activeMockClient._upsertedCalls.find(
      (c) => c.table === "property_owner_details"
    );
    expect(ownerUpsert).toBeDefined();
    expect(ownerUpsert?.payload).toMatchObject({
      plan_type: "plan_b_admission",
      annual_fee_inr: 0,
      admission_fee_inr: 1000,
    });
  });

  it("PATCH /api/admin/enquiries/[id] confirms admission and logs Plan B ₹1,000 fee", async () => {
    const { PATCH } = await import("@/app/api/admin/enquiries/[id]/route");
    const req = new Request(
      "http://localhost/api/admin/enquiries/22222222-2222-4222-8222-222222222222",
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: "admission_confirmed",
          admin_notes: "Joined Double Sharing",
          confirm_admission: {
            room_type: "Double Sharing",
          },
        }),
      }
    );

    const res = await PATCH(req, {
      params: Promise.resolve({ id: "22222222-2222-4222-8222-222222222222" }),
    });
    const json = await res.json();
    expect(res.status).toBe(200);
    expect(json.admission_record).toMatchObject({
      owner_plan_at_admission: "plan_b_admission",
      commission_applicable_inr: 1000,
      commission_status: "pending",
    });
  });

  it("POST /api/admin/upload validates MIME type and uploads images to property-images bucket", async () => {
    mockStorageUpload.mockResolvedValueOnce({ error: null });
    mockStorageGetPublicUrl.mockReturnValueOnce({
      data: {
        publicUrl:
          "https://demo.supabase.co/storage/v1/object/public/property-images/test/img.webp",
      },
    });

    const { POST } = await import("@/app/api/admin/upload/route");

    const badForm = new FormData();
    badForm.append(
      "file",
      new File(["hello"], "evil.exe", { type: "application/x-msdownload" })
    );
    const badRes = await POST(
      new Request("http://localhost/api/admin/upload", {
        method: "POST",
        body: badForm,
      })
    );
    expect(badRes.status).toBe(400);

    const okForm = new FormData();
    okForm.append(
      "file",
      new File([new Uint8Array([1, 2, 3])], "room.webp", {
        type: "image/webp",
      })
    );
    okForm.append("slug", "azara-pg");
    const okRes = await POST(
      new Request("http://localhost/api/admin/upload", {
        method: "POST",
        body: okForm,
      })
    );
    const okJson = await okRes.json();
    expect(okRes.status).toBe(201);
    expect(okJson.storage_path).toMatch(/^azara-pg\/.*\.webp$/);
    expect(okJson.image_url).toContain("property-images");
  });
});
