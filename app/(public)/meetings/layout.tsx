import type { ReactNode } from "react";
import Link from "next/link";

export default function MeetingsLayout({
    children,
}: {
    children: ReactNode;
}) {
    return (
        <section className="mx-auto w-full max-w-6xl px-4 py-8">
            <div>
                <div>
                    <Link href="/meetings" className="bg-slate-900 text-white px-4 py-2 rounded-lg hover:bg-blue-700 m-4 b">All Meetings</Link>
                    <Link href="/meetings/current" className="bg-slate-900 text-white px-4 py-2 rounded-lg hover:bg-blue-700 m-4 ">Current Sunday</Link>
                </div>
            </div>
            {children}
        </section>
    );
}

