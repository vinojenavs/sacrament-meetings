import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import MeetingForm from '@/components/MeetingForm';
import { updateMeeting } from '@/lib/actions';
import { getMeetingById } from '@/lib/meetings-db';

type EditMeetingPageProps = {
  params: Promise<{
    admin: string;
    id: string;
  }>;
};

async function EditMeetingLoader({
  params,
}: {
  params: Promise<{ admin: string; id: string }>;
}) {
  const { admin, id } = await params;
  const meetingId = Number(id);
  const basePath = `/${admin}/meetings`;

  if (!Number.isInteger(meetingId) || meetingId <= 0) {
    notFound();
  }

  const meeting = await getMeetingById(meetingId);

  if (!meeting) {
    notFound();
  }

  return (
    <>
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-blue-900">
          Edit Sacrament Meeting
        </h1>

        <Link
          href={`$meetings/${meetingId}`}
          className="text-blue-700 hover:underline"
        >
          Back to Meeting
        </Link>
      </div>

      <div className="bg-white rounded-xl shadow-md p-6">
        <MeetingForm
          meeting={meeting}
          action={updateMeeting.bind(null, meetingId)}
        />
      </div>
    </>
  );
}

export default function EditMeetingPage({ params }: EditMeetingPageProps) {
  return (
    <main className="max-w-4xl mx-auto p-6 space-y-6">
      <Suspense
        fallback={
          <div className="bg-white rounded-xl shadow-md p-6">
            Loading meeting details...
          </div>
        }
      >
        <EditMeetingLoader params={params} />
      </Suspense>
    </main>
  );
}