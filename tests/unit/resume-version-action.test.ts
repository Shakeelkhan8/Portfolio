import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * Regression: adding a new resume version with "Set as active download" left the
 * previous version active too. The action deactivated the others with
 * `.neq("id", "")`; Postgres rejects "" for a uuid column, the error was never
 * checked, and the public query (order by display_order, limit 1) kept serving
 * the old file. Found live on 2026-12-13.
 *
 * The fake below is just enough of the Supabase query builder for this action,
 * and like Postgres it rejects a non-uuid value compared against the id column.
 */

type Row = Record<string, unknown>;
type Filter = { op: "eq" | "neq"; col: string; val: unknown };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const OLD_ID = "11111111-1111-4111-8111-111111111111";
const NEW_MEDIA = "22222222-2222-4222-8222-222222222222";
const OLD_MEDIA = "33333333-3333-4333-8333-333333333333";

let tables: Record<string, Row[]>;
let nextId = 0;

function query(table: string) {
  let kind: "select" | "update" | "insert" = "select";
  let payload: Row = {};
  const filters: Filter[] = [];

  const run = (): { data: Row[] | null; error: { message: string } | null } => {
    for (const f of filters) {
      if (f.col === "id" && !UUID.test(String(f.val))) {
        return { data: null, error: { message: `invalid input syntax for type uuid: "${f.val}"` } };
      }
    }
    const rows = tables[table] ?? (tables[table] = []);
    const match = (r: Row) =>
      filters.every((f) => (f.op === "eq" ? r[f.col] === f.val : r[f.col] !== f.val));

    if (kind === "insert") {
      const row = { id: `aaaaaaaa-aaaa-4aaa-8aaa-${String(++nextId).padStart(12, "0")}`, ...payload };
      rows.push(row);
      return { data: [row], error: null };
    }
    const hit = rows.filter(match);
    if (kind === "update") hit.forEach((r) => Object.assign(r, payload));
    return { data: hit, error: null };
  };

  const builder = {
    select: () => builder,
    update: (p: Row) => ((kind = "update"), (payload = p), builder),
    insert: (p: Row) => ((kind = "insert"), (payload = p), builder),
    eq: (col: string, val: unknown) => (filters.push({ op: "eq", col, val }), builder),
    neq: (col: string, val: unknown) => (filters.push({ op: "neq", col, val }), builder),
    maybeSingle: async () => {
      const { data, error } = run();
      return { data: data?.[0] ?? null, error };
    },
    single: async () => {
      const { data, error } = run();
      return { data: data?.[0] ?? null, error };
    },
    then: (resolve: (v: ReturnType<typeof run>) => unknown) => resolve(run()),
  };
  return builder;
}

vi.mock("@/lib/admin/require-admin", () => ({
  requireAdmin: async () => ({
    supabase: { from: (table: string) => query(table) },
    user: { id: "admin-user" },
  }),
}));
vi.mock("@/lib/db/revalidate", () => ({ revalidateAfterResumeChange: vi.fn() }));

const { upsertResumeVersionAction } = await import("@/lib/admin/actions/resume");

function form(fields: Record<string, string>) {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) data.set(key, value);
  return data;
}

const activeIds = () =>
  tables.resume_versions.filter((r) => r.is_active).map((r) => r.id);

describe("upsertResumeVersionAction", () => {
  beforeEach(() => {
    nextId = 0;
    tables = {
      media_files: [
        { id: NEW_MEDIA, mime_type: "application/pdf" },
        { id: OLD_MEDIA, mime_type: "application/pdf" },
      ],
      resume_versions: [
        { id: OLD_ID, title: "Resume", file_media_id: OLD_MEDIA, display_order: 0, is_active: true },
      ],
      audit_logs: [],
    };
  });

  it("adding a new active version leaves exactly that version active", async () => {
    const result = await upsertResumeVersionAction(
      {},
      form({ title: "Resume", fileMediaId: NEW_MEDIA, displayOrder: "0", isActive: "on" }),
    );

    expect(result).toEqual({ success: "Resume version saved." });
    const created = tables.resume_versions.find((r) => r.file_media_id === NEW_MEDIA);
    expect(activeIds()).toEqual([created?.id]);
  });

  it("making an existing version active deactivates the others", async () => {
    tables.resume_versions.push({
      id: "44444444-4444-4444-8444-444444444444",
      title: "Resume",
      file_media_id: NEW_MEDIA,
      display_order: 0,
      is_active: false,
    });

    await upsertResumeVersionAction(
      {},
      form({
        id: "44444444-4444-4444-8444-444444444444",
        title: "Resume",
        fileMediaId: NEW_MEDIA,
        displayOrder: "0",
        isActive: "on",
      }),
    );

    expect(activeIds()).toEqual(["44444444-4444-4444-8444-444444444444"]);
  });

  it("adding an inactive version leaves the current active version alone", async () => {
    await upsertResumeVersionAction(
      {},
      form({ title: "Draft", fileMediaId: NEW_MEDIA, displayOrder: "1" }),
    );

    expect(activeIds()).toEqual([OLD_ID]);
  });
});
