import Link from 'next/link';
import MeetingForm from '@/components/MeetingForm';
import { createMeeting } from '@/lib/actions';

type CreateMeetingPageProps = {
  params: Promise<{ admin: string }>;
};

export default async function CreateMeetingPage({
  params,
}: CreateMeetingPageProps) {
  const { admin } = await params;
  const basePath = `/${admin}/meetings`;

  return (
    <main className="max-w-4xl mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-blue-900">
          Create Sacrament Meeting
        </h1>

        <Link href="/meetings" className="text-blue-700 hover:underline">
          Back to Meetings
        </Link>
      </div>

      <div className="bg-white rounded-xl shadow-md p-6">
        <MeetingForm action={createMeeting.bind(null)} />
      </div>
    </main>
  );
}