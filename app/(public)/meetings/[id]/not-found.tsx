
import Link from 'next/link';

export default function MeetingNotFound() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center p-6">
      <div className="bg-white rounded-xl shadow-md p-8 max-w-lg w-full text-center space-y-4">

        <h1 className="text-3xl font-bold text-blue-900">
          Meeting Not Found
        </h1>

        <p className="text-slate-600">
          Sorry, the meeting you are looking for does not exist
          or may have been removed.
        </p>

        <Link
          href="/meetings"
          className="inline-block bg-blue-900 text-white px-6 py-2 rounded-lg hover:bg-blue-800"
        >
          Back to Meetings
        </Link>

      </div>
    </div>
  );
}
