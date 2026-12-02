'use server';
import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { notFound, redirect } from 'next/navigation';
import {
  addMeeting,
  updateMeeting as updateMeetingDB,
  deleteMeeting as deleteMeetingDB,
} from './meetings-db';
import type { MeetingType } from './types';
import { AuthError } from "next-auth";
import { signIn, signOut } from "@/auth";
import { neon } from '@neondatabase/serverless';
import { auth } from '@/auth';

const sql = neon(process.env.DATABASE_URL!);

export type ActionState = {
  error?: string;
  fieldErrors?: Record<string, string[]>;
};

const HymnSchema = z.object({
  number: z.number().int().min(1, 'Hymn number must be at least 1'),
  title: z.string().trim().min(1, 'Hymn title is required'),
});

const MeetingFormSchema = z.object({
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid meeting date')
    .refine((value) => {
      const date = new Date(`${value}T00:00:00Z`);
      return (
        !Number.isNaN(date.getTime()) &&
        date.toISOString().slice(0, 10) === value
      );
    }, 'Invalid calendar date'),
  meetingType: z.enum(['testimony', 'regular', 'stake', 'general']),
  presiding: z.string().trim().min(1, 'Presiding is required').max(255),
  conducting: z.string().trim().min(1, 'Conducting is required').max(255),
  announcements: z.array(z.string().trim()).transform((items) =>
    items.filter(Boolean)
  ),
  openingHymn: HymnSchema,
  openingPrayer: z
    .string()
    .trim()
    .min(1, 'Opening prayer is required')
    .max(255),
  wardBusiness: z
    .array(z.object({ description: z.string().trim() }))
    .transform((items) => items.filter((item) => item.description.length > 0)),
  stakeBusiness: z.boolean(),
  sacramentHymn: HymnSchema,
  speakers: z
    .array(
      z.object({
        name: z.string().trim(),
        topic: z.string().trim(),
        type: z.enum(['speaker', 'musical-number']),
      })
    )
    .transform((items) =>
      items.filter((item) => item.name.length > 0 || item.topic.length > 0)
    )
    .pipe(
      z.array(
        z.object({
          name: z.string().min(1, 'Speaker/participant name is required'),
          topic: z.string().min(1, 'Topic or musical number is required'),
          type: z.enum(['speaker', 'musical-number']),
        })
      )
    ),
  closingHymn: HymnSchema,
  closingPrayer: z
    .string()
    .trim()
    .min(1, 'Closing prayer is required')
    .max(255),
});

const LoginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email address."),
  password: z.string().min(8, "Password must be at least 8 characters."),
});

const SignupSchema = z.object({
  name: z.string().trim().min(2, "Name must have at least 2 characters.").max(100),
  email: z.string().trim().toLowerCase().email("Enter a valid email address."),
  password: z.string().min(8, "Password must be at least 8 characters."),
});

function parseJSON(value: FormDataEntryValue | null, fieldName: string) {
  if (typeof value !== 'string') {
    throw new Error(`Missing or invalid JSON field: ${fieldName}`);
  }
  return JSON.parse(value);
}

function extractMeetingData(formData: FormData) {
  return {
    date: String(formData.get('date') ?? ''),
    meetingType: String(formData.get('meetingType') ?? '') as MeetingType,
    presiding: String(formData.get('presiding') ?? ''),
    conducting: String(formData.get('conducting') ?? ''),
    announcements: parseJSON(formData.get('announcements'), 'announcements'),
    openingHymn: parseJSON(formData.get('openingHymn'), 'openingHymn'),
    openingPrayer: String(formData.get('openingPrayer') ?? ''),
    wardBusiness: parseJSON(formData.get('wardBusiness'), 'wardBusiness'),
    stakeBusiness:
      formData.get('stakeBusiness') === 'true' ||
      formData.get('stakeBusiness') === 'on',
    sacramentHymn: parseJSON(formData.get('sacramentHymn'), 'sacramentHymn'),
    speakers: parseJSON(formData.get('speakers'), 'speakers'),
    closingHymn: parseJSON(formData.get('closingHymn'), 'closingHymn'),
    closingPrayer: String(formData.get('closingPrayer') ?? ''),
  };
}

// CREATE MEETING
export async function createMeeting(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  let raw: unknown;

  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }

  try {
    raw = extractMeetingData(formData);
  } catch (error) {
    console.error('createMeeting form extraction error:', error);
    return {
      error:
        error instanceof Error ? error.message : 'Invalid form data submitted.',
    };
  }

  const parsed = MeetingFormSchema.safeParse(raw);

  if (!parsed.success) {
    console.error('createMeeting validation error:', parsed.error.flatten());
    return {
      error: 'Please fix the highlighted validation errors below.',
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const meeting = await addMeeting(parsed.data);

    revalidatePath('/meetings');
    revalidatePath(`/meetings/${meeting.id}`);
    redirect(`/meetings/${meeting.id}`); // or redirect('/meetings')
  } catch (error) {
    if (error && typeof error === 'object' && 'digest' in error) {
      throw error;
    }

    console.error('createMeeting database error:', error);
    return {
      error: 'Database error: unable to create meeting.',
    };
  }
}

// UPDATE MEETING
export async function updateMeeting(
  id: number,
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  if (!Number.isInteger(id) || id <= 0) {
    return { error: 'Invalid meeting ID.' };
  }

  let raw: unknown;
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }

  try {
    raw = extractMeetingData(formData);
  } catch (error) {
    console.error('updateMeeting form extraction error:', error);
    return {
      error:
        error instanceof Error ? error.message : 'Invalid form data submitted.',
    };
  }

  const parsed = MeetingFormSchema.safeParse(raw);

  if (!parsed.success) {
    console.error('updateMeeting validation error:', parsed.error.flatten());
    return {
      error: 'Please fix the highlighted validation errors below.',
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const meeting = await updateMeetingDB(id, parsed.data);

    if (!meeting) {
      return { error: 'Meeting not found.' };
    }

    revalidatePath('/meetings');
    revalidatePath(`/meetings/${id}`);
    redirect(`/meetings/${id}`);
  } catch (error) {
    if (error && typeof error === 'object' && 'digest' in error) {
      throw error;
    }

    console.error('updateMeeting database error:', error);
    return {
      error: 'Database error: unable to update meeting.',
    };
  }
}

// DELETE MEETING
export async function deleteMeeting(id: number) {
  if (!Number.isInteger(id) || id <= 0) {
    redirect(`/meetings?error=Invalid meeting ID`);
  }

  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }

  try {
    const deleted = await deleteMeetingDB(id);

    if (!deleted) {
      notFound();
    }

    revalidatePath("/meetings");
    redirect("meetings");
  } catch (error) {
    if (error && typeof error === 'object' && 'digest' in error) {
      throw error;
    }

    console.error('deleteMeeting database error:', error);
    redirect(`/meetings?error=Unable to delete meeting`);
  }
}

export type FormState = string | undefined;

export async function authenticate(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = LoginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return parsed.error.issues[0]?.message ?? "Invalid email or password.";
  }

  try {
    await signIn("credentials", {
      email: parsed.data.email,
      password: parsed.data.password,
      redirectTo: "/dashboard",
    });
  } catch (error) {
    if (error instanceof AuthError) {
      switch (error.type) {
        case "CredentialsSignin":
          return "Invalid email or password.";
        default:
          return "Unable to sign in right now. Please try again.";
      }
    }
    throw error;
  }
}

export async function handleSignOut(): Promise<void> {
  await signOut({ redirectTo: "/login" });
}