import type {
  SacramentMeeting,
  WardBusinessItem,
  Hymn,
  SpeakerItem,
} from "./types";
import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_URL!);
const ITEMS_PER_PAGE = 5;

const fallbackHymn: Hymn = { number: 0, title: "" };

function parseJsonField<T>(value: unknown, fallback: T): T {
  if (value === null || value === undefined) return fallback;
  if (typeof value === "string") {
    try {
      return JSON.parse(value) as T;
    } catch {
      return fallback;
    }
  }
  return value as T;
}

function normalizeMeeting(row: Record<string, unknown>): SacramentMeeting {
  const parsedWardBusiness = parseJsonField<unknown>(row.wardBusiness, []);
  const wardBusiness: WardBusinessItem[] = Array.isArray(parsedWardBusiness)
    ? parsedWardBusiness.map((item) =>
        typeof item === "string"
          ? { description: item }
          : { description: String((item as { description?: unknown })?.description ?? "") }
      )
    : [];

  return {
    id: Number(row.id),
    date: String(row.date ?? ""),
    meetingType: row.meetingType as SacramentMeeting["meetingType"],
    presiding: String(row.presiding ?? ""),
    conducting: String(row.conducting ?? ""),
    announcements: Array.isArray(row.announcements)
      ? row.announcements.map(String)
      : [],
    openingHymn: parseJsonField<Hymn>(row.openingHymn, fallbackHymn),
    openingPrayer: String(row.openingPrayer ?? ""),
    wardBusiness,
    stakeBusiness: Boolean(row.stakeBusiness),
    sacramentHymn: parseJsonField<Hymn>(row.sacramentHymn, fallbackHymn),
    speakers: parseJsonField<SpeakerItem[]>(row.speakers, []),
    closingHymn: parseJsonField<Hymn>(row.closingHymn, fallbackHymn),
    closingPrayer: String(row.closingPrayer ?? ""),
  };
}

export async function getMeetings(
  query: string = "",
  currentPage: number = 1,
  date: string = ""
): Promise<SacramentMeeting[]> {
  const searchTerm = `%${query}%`;
  const filterDate = date || null;
  const offset = (currentPage - 1) * ITEMS_PER_PAGE;

  const rows = await sql`
    SELECT
      id,
      TO_CHAR(date, 'YYYY-MM-DD') AS "date",
      meeting_type AS "meetingType",
      presiding,
      conducting,
      announcement AS "announcements",
      opening_hymn AS "openingHymn",
      opening_prayer AS "openingPrayer",
      ward_business AS "wardBusiness",
      stake_business AS "stakeBusiness",
      sacrament_hymn AS "sacramentHymn",
      speakers,
      closing_hymn AS "closingHymn",
      closing_prayer AS "closingPrayer"
    FROM meetings
    WHERE
      (
        presiding ILIKE ${searchTerm}
        OR conducting ILIKE ${searchTerm}
        OR meeting_type ILIKE ${searchTerm}
        OR speakers::text ILIKE ${searchTerm}
      )
      AND (${filterDate}::text IS NULL OR date = ${filterDate}::date)
    ORDER BY date DESC
    LIMIT ${ITEMS_PER_PAGE} OFFSET ${offset}
  `;

  return rows.map((row) => normalizeMeeting(row as Record<string, unknown>));
}

export async function getMeetingsTotalCount(
  query: string = "",
  date: string = ""
): Promise<number> {
  const searchTerm = `%${query}%`;
  const filterDate = date || null;

  const rows = await sql`
    SELECT COUNT(*) FROM meetings
    WHERE
      (
        presiding ILIKE ${searchTerm}
        OR conducting ILIKE ${searchTerm}
        OR meeting_type ILIKE ${searchTerm}
        OR speakers::text ILIKE ${searchTerm}
      )
      AND (
        ${filterDate}::text IS NULL
        OR date = ${filterDate}::date
      )
  `;

  return Number(rows[0].count);
}

export async function getMeetingById(
  id: number
): Promise<SacramentMeeting | null> {
  const rows = await sql`
    SELECT
      id,
      TO_CHAR(date, 'YYYY-MM-DD') AS "date",
      meeting_type AS "meetingType",
      presiding,
      conducting,
      announcement AS "announcements",
      opening_hymn AS "openingHymn",
      opening_prayer AS "openingPrayer",
      ward_business AS "wardBusiness",
      stake_business AS "stakeBusiness",
      sacrament_hymn AS "sacramentHymn",
      speakers,
      closing_hymn AS "closingHymn",
      closing_prayer AS "closingPrayer"
    FROM meetings
    WHERE id = ${id}
  `;

  if (!rows[0]) return null;
  return normalizeMeeting(rows[0] as Record<string, unknown>);
}

// ADD MEETING
export async function addMeeting(
  data: Omit<SacramentMeeting, "id">
): Promise<SacramentMeeting> {
  const result = await sql`
    INSERT INTO meetings (
      date,
      meeting_type,
      presiding,
      conducting,
      announcement,
      opening_hymn,
      opening_prayer,
      ward_business,
      stake_business,
      sacrament_hymn,
      speakers,
      closing_hymn,
      closing_prayer
    )
    VALUES (
      ${data.date}::date,
      ${data.meetingType},
      ${data.presiding},
      ${data.conducting},
      ARRAY(
        SELECT jsonb_array_elements_text(
          ${JSON.stringify(data.announcements ?? [])}::jsonb
        )
      ),
      ${JSON.stringify(data.openingHymn)}::jsonb,
      ${data.openingPrayer},
      ${JSON.stringify(data.wardBusiness ?? [])},
      ${data.stakeBusiness},
      ${JSON.stringify(data.sacramentHymn)}::jsonb,
      ${JSON.stringify(data.speakers ?? [])}::jsonb,
      ${JSON.stringify(data.closingHymn)}::jsonb,
      ${data.closingPrayer}
    )
    RETURNING
      id,
      TO_CHAR(date, 'YYYY-MM-DD') AS "date",
      meeting_type AS "meetingType",
      presiding,
      conducting,
      announcement AS "announcements",
      opening_hymn AS "openingHymn",
      opening_prayer AS "openingPrayer",
      ward_business AS "wardBusiness",
      stake_business AS "stakeBusiness",
      sacrament_hymn AS "sacramentHymn",
      speakers,
      closing_hymn AS "closingHymn",
      closing_prayer AS "closingPrayer"
  `;

  return normalizeMeeting(result[0] as Record<string, unknown>);
}

// UPDATE MEETING
export async function updateMeeting(
  id: number,
  updates: Partial<SacramentMeeting>
): Promise<SacramentMeeting | null> {
  const result = await sql`
    UPDATE meetings
    SET
      date = COALESCE(${updates.date ?? null}::date, date),
      meeting_type = COALESCE(${updates.meetingType ?? null}, meeting_type),
      presiding = COALESCE(${updates.presiding ?? null}, presiding),
      conducting = COALESCE(${updates.conducting ?? null}, conducting),
      announcement = CASE
        WHEN ${updates.announcements !== undefined}
        THEN ARRAY(
          SELECT jsonb_array_elements_text(
            ${JSON.stringify(updates.announcements ?? [])}::jsonb
          )
        )
        ELSE announcement
      END,
      opening_hymn = COALESCE(
        ${
          updates.openingHymn !== undefined
            ? JSON.stringify(updates.openingHymn)
            : null
        }::jsonb,
        opening_hymn
      ),
      opening_prayer = COALESCE(${updates.openingPrayer ?? null}, opening_prayer),
      ward_business = COALESCE(
        ${
          updates.wardBusiness !== undefined
            ? JSON.stringify(updates.wardBusiness)
            : null
        },
        ward_business
      ),
      stake_business = COALESCE(${updates.stakeBusiness ?? null}, stake_business),
      sacrament_hymn = COALESCE(
        ${
          updates.sacramentHymn !== undefined
            ? JSON.stringify(updates.sacramentHymn)
            : null
        }::jsonb,
        sacrament_hymn
      ),
      speakers = COALESCE(
        ${
          updates.speakers !== undefined
            ? JSON.stringify(updates.speakers)
            : null
        }::jsonb,
        speakers
      ),
      closing_hymn = COALESCE(
        ${
          updates.closingHymn !== undefined
            ? JSON.stringify(updates.closingHymn)
            : null
        }::jsonb,
        closing_hymn
      ),
      closing_prayer = COALESCE(${updates.closingPrayer ?? null}, closing_prayer)
    WHERE id = ${id}
    RETURNING
      id,
      TO_CHAR(date, 'YYYY-MM-DD') AS "date",
      meeting_type AS "meetingType",
      presiding,
      conducting,
      announcement AS "announcements",
      opening_hymn AS "openingHymn",
      opening_prayer AS "openingPrayer",
      ward_business AS "wardBusiness",
      stake_business AS "stakeBusiness",
      sacrament_hymn AS "sacramentHymn",
      speakers,
      closing_hymn AS "closingHymn",
      closing_prayer AS "closingPrayer"
  `;

  if (!result[0]) return null;
  return normalizeMeeting(result[0] as Record<string, unknown>);
}

// DELETE MEETING
export async function deleteMeeting(id: number): Promise<boolean> {
  const result = await sql`
    DELETE FROM meetings
    WHERE id = ${id}
    RETURNING id
  `;

  return result.length > 0;
}