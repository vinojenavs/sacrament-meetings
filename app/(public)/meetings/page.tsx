import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { auth } from "@/auth";
import MeetingSearch from "@/components/MeetingSearch";
import MeetingCard from "@/components/MeetingCard";
import type { SacramentMeeting } from "@/lib/types";
import { getServerBaseUrl } from "@/lib/server-url";
import { Pagination } from "@/components/Pagination";

type MeetingsResponse = {
    meetings: SacramentMeeting[];
    currentPage: number;
    totalPages: number;
    totalMeetings: number;
};

export const metadata: Metadata = {
  title: "All Meetings",
  description: "Browse previous and upcoming sacrament meeting agendas.",
};

async function fetchMeetings(
    query: string = "",
    page: number = 1,
    date: string = "",
): Promise<MeetingsResponse> {
    const baseUrl = await getServerBaseUrl();
    const params = new URLSearchParams({
        query,
        page: String(page),
        date,
    });
    const response = await fetch(
        `${baseUrl}/api/meetings?${params.toString()}`,
        { cache: "no-store" },
    );
    if (!response.ok) {
        const errorText = await response.text().catch(() => "");
        throw new Error(
            `Failed to fetch meetings (${response.status}): ${errorText}`,
        );
    }
    return response.json() as Promise<MeetingsResponse>;
}

async function MeetingsContent(props: {
    searchParams: Promise<{
        query?: string;
        page?: string;
        date?: string;
    }>;
}) {
    await connection();
    const [{ query = "", page = "1", date = "" }, session] = await Promise.all([
        props.searchParams,
        auth(),
    ]);

    const isLoggedIn = !!session?.user;
    const currentPage = Math.max(1, Number(page) || 1);
    const data = await fetchMeetings(query, currentPage, date);
    const { meetings, totalPages } = data;

    return (
        <div>
            {meetings.length === 0 ? (
                <div className="space-y-4">
                    <p className="rounded-lg bg-white p-6 text-slate-600">
                        No meetings are currently available.
                    </p>
                    {isLoggedIn && (
                        <Link
                            href="/meetings/new"
                            className="inline-block rounded-lg bg-green-700 px-4 py-2 text-white hover:bg-green-500"
                        >
                            Create New Meeting
                        </Link>
                    )}
                </div>
            ) : (
                <div>
                    <div className="grid gap-6 md:grid-cols-2">
                        {meetings.map((meeting) => (
                            <MeetingCard key={meeting.id} meeting={meeting} isLoggedIn={isLoggedIn} />
                        ))}
                    </div>
                    {isLoggedIn && (
                        <Link
                            href="/meetings/new"
                            className="m-4 mt-4 inline-block rounded-lg bg-green-700 px-4 py-2 text-white hover:bg-green-500"
                        >
                            Create New Meeting
                        </Link>
                    )}
                </div>
            )}

            {totalPages > 1 && <Pagination totalPages={totalPages} />}
        </div>
    );
}

export default function MeetingsPage(props: {
    searchParams: Promise<{
        query?: string;
        page?: string;
        date?: string;
    }>;
}) {
    return (
        <div className="mx-auto max-w-6xl px-6 py-10">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-slate-900">All Meetings</h1>
                <p className="mt-2 text-slate-600">
                    Browse previous sacrament meeting agendas.
                </p>
            </div>
            <MeetingSearch />
            <Suspense
                fallback={
                    <p className="mt-6 rounded-lg bg-white p-6 text-slate-500">
                        Loading meetings...
                    </p>
                }
            >
                <MeetingsContent searchParams={props.searchParams} />
            </Suspense>
        </div>
    );
}