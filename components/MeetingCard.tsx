import Link from "next/link";
import { SacramentMeeting } from "@/lib/types";
import { deleteMeeting } from "@/lib/actions";

interface SacramentMeetingProps {
    meeting: SacramentMeeting;
    isLoggedIn?: boolean;
}

export default function MeetingCard({ meeting, isLoggedIn }: SacramentMeetingProps) {
    return (
        <div className="bg-white rounded-xl shadow-md p-6 border">
            <h2 className="text-xl font-bold text-slate-900">{meeting.meetingType}</h2>
            <p className="text-gray-600 mt-2">{meeting.date}</p>
            <Link href={`/meetings/${meeting.id}`} className="inline-block mt-4 bg-blue-900 text-white px-4 py-2 rounded-lg hover:bg-blue-700">View Meeting Details</Link>
            {isLoggedIn && (
                <form action={deleteMeeting.bind(null, (meeting.id))}>
                    <button type="submit" className="mt-3 inline-block rounded-lg bg-red-500 px-4 py-2 text-white hover:bg-red-600">
                        Delete Meeting
                    </button>
                </form>
            )}
        </div>
    );
}