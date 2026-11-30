'use client';

import { useActionState, useState } from 'react';
import type { SacramentMeeting, MeetingType } from '@/lib/types';
import type { ActionState } from '@/lib/actions';

type MeetingFormProps = {
  meeting?: SacramentMeeting;
  action: (prevState: ActionState, formData: FormData) => Promise<ActionState>;
};

const emptyHymn = {
  number: 0,
  title: '',
};

const initialState: ActionState = {};

function makeId() {
  return typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2);
}

export default function MeetingForm({ meeting, action }: MeetingFormProps) {
  const [state, formAction, isPending] = useActionState(action, initialState);

  const [announcements, setAnnouncements] = useState(() =>
    (meeting?.announcements ?? []).map((text) => ({ id: makeId(), text }))
  );

  const [wardBusiness, setWardBusiness] = useState(() =>
    (Array.isArray(meeting?.wardBusiness) ? meeting.wardBusiness : []).map(
      (item) => ({
        id: makeId(),
        description: item.description ?? '',
      })
    )
  );

  const [speakers, setSpeakers] = useState(() =>
    (Array.isArray(meeting?.speakers) ? meeting.speakers : []).map(
      (speaker) => ({
        id: makeId(),
        name: speaker.name ?? '',
        topic: speaker.topic ?? '',
        type: speaker.type ?? ('speaker' as const),
      })
    )
  );

  const [openingHymn, setOpeningHymn] = useState(
    meeting?.openingHymn ?? emptyHymn
  );
  const [sacramentHymn, setSacramentHymn] = useState(
    meeting?.sacramentHymn ?? emptyHymn
  );
  const [closingHymn, setClosingHymn] = useState(
    meeting?.closingHymn ?? emptyHymn
  );
  const [stakeBusiness, setStakeBusiness] = useState(
    meeting?.stakeBusiness ?? false
  );

  const meetingTypes: MeetingType[] = [
    'testimony',
    'regular',
    'stake',
    'general',
  ];

  function updateAnnouncement(id: string, value: string) {
    setAnnouncements((previous) =>
      previous.map((item) => (item.id === id ? { ...item, text: value } : item))
    );
  }

  function updateWardBusiness(id: string, value: string) {
    setWardBusiness((previous) =>
      previous.map((item) =>
        item.id === id ? { ...item, description: value } : item
      )
    );
  }

  function updateSpeaker(
    id: string,
    field: 'name' | 'topic' | 'type',
    value: string
  ) {
    setSpeakers((previous) =>
      previous.map((speaker) =>
        speaker.id === id ? { ...speaker, [field]: value } : speaker
      )
    );
  }

  function updateHymn(
    hymn: 'opening' | 'sacrament' | 'closing',
    field: 'number' | 'title',
    value: string
  ) {
    const setter = {
      opening: setOpeningHymn,
      sacrament: setSacramentHymn,
      closing: setClosingHymn,
    }[hymn];

    setter((previous) => ({
      ...previous,
      [field]: field === 'number' ? (value === '' ? 0 : Number(value)) : value,
    }));
  }

  return (
    <form action={formAction} className="space-y-8 text-slate-900">
      {state.error && (
        <div
          role="alert"
          className="rounded-lg border border-red-300 bg-red-50 p-4 text-red-800"
        >
          <p className="font-semibold">{state.error}</p>
          {state.fieldErrors && (
            <ul className="mt-2 list-disc list-inside text-sm space-y-1">
              {Object.entries(state.fieldErrors).map(([field, messages]) =>
                messages?.map((msg, i) => (
                  <li key={`${field}-${i}`}>
                    <span className="font-medium">{field}:</span> {msg}
                  </li>
                ))
              )}
            </ul>
          )}
        </div>
      )}

      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-blue-900">
          Meeting Information
        </h2>
        <div>
          <label className="block font-medium mb-1">Meeting Date</label>
          <input
            type="date"
            name="date"
            defaultValue={meeting?.date ?? ''}
            required
            className="w-full border rounded-lg p-3"
          />
        </div>
        <div>
          <label className="block font-medium mb-1">Meeting Type</label>
          <select
            name="meetingType"
            defaultValue={meeting?.meetingType ?? 'regular'}
            required
            className="w-full border rounded-lg p-3"
          >
            {meetingTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block font-medium mb-1">Presiding</label>
          <input
            type="text"
            name="presiding"
            defaultValue={meeting?.presiding ?? ''}
            maxLength={255}
            required
            className="w-full border rounded-lg p-3"
          />
        </div>
        <div>
          <label className="block font-medium mb-1">Conducting</label>
          <input
            type="text"
            name="conducting"
            defaultValue={meeting?.conducting ?? ''}
            maxLength={255}
            required
            className="w-full border rounded-lg p-3"
          />
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-blue-900">Announcements</h2>
        {announcements.map((announcement) => (
          <div key={announcement.id} className="flex gap-2">
            <input
              type="text"
              value={announcement.text}
              onChange={(e) =>
                updateAnnouncement(announcement.id, e.target.value)
              }
              placeholder="Enter announcement"
              className="flex-1 border rounded-lg p-3"
            />
            <button
              type="button"
              onClick={() =>
                setAnnouncements((previous) =>
                  previous.filter((item) => item.id !== announcement.id)
                )
              }
              className="bg-red-100 text-red-700 px-3 rounded-lg"
            >
              Remove
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={() =>
            setAnnouncements((previous) => [
              ...previous,
              { id: makeId(), text: '' },
            ])
          }
          className="text-blue-700 font-medium"
        >
          + Add Announcement
        </button>
        <input
          type="hidden"
          name="announcements"
          value={JSON.stringify(
            announcements.map((a) => a.text.trim()).filter(Boolean)
          )}
        />
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-blue-900">Opening Hymn</h2>
        <input
          type="number"
          min="1"
          required
          value={openingHymn.number || ''}
          onChange={(e) => updateHymn('opening', 'number', e.target.value)}
          placeholder="Hymn number"
          className="w-full border rounded-lg p-3"
        />
        <input
          type="text"
          required
          value={openingHymn.title}
          onChange={(e) => updateHymn('opening', 'title', e.target.value)}
          placeholder="Hymn title"
          className="w-full border rounded-lg p-3"
        />
        <input
          type="hidden"
          name="openingHymn"
          value={JSON.stringify(openingHymn)}
        />
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-blue-900">Opening Prayer</h2>
        <input
          type="text"
          name="openingPrayer"
          defaultValue={meeting?.openingPrayer ?? ''}
          maxLength={255}
          required
          placeholder="Person offering opening prayer"
          className="w-full border rounded-lg p-3"
        />
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-blue-900">Ward Business</h2>
        {wardBusiness.map((business) => (
          <div key={business.id} className="flex gap-2">
            <input
              type="text"
              value={business.description}
              onChange={(e) =>
                updateWardBusiness(business.id, e.target.value)
              }
              placeholder="Enter ward business"
              className="flex-1 border rounded-lg p-3"
            />
            <button
              type="button"
              onClick={() =>
                setWardBusiness((previous) =>
                  previous.filter((item) => item.id !== business.id)
                )
              }
              className="bg-red-100 text-red-700 px-3 rounded-lg"
            >
              Remove
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={() =>
            setWardBusiness((previous) => [
              ...previous,
              { id: makeId(), description: '' },
            ])
          }
          className="text-blue-700 font-medium"
        >
          + Add Ward Business
        </button>
        <input
          type="hidden"
          name="wardBusiness"
          value={JSON.stringify(
            wardBusiness.map(({ description }) => ({ description }))
          )}
        />
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-blue-900">Stake Business</h2>
        <label className="flex items-center gap-3">
          <input
            type="checkbox"
            checked={stakeBusiness}
            onChange={(e) => setStakeBusiness(e.target.checked)}
            className="w-5 h-5"
          />
          <span className="text-slate-700">Include Stake Business</span>
        </label>
        <input
          type="hidden"
          name="stakeBusiness"
          value={String(stakeBusiness)}
        />
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-blue-900">Sacrament Hymn</h2>
        <input
          type="number"
          min="1"
          required
          value={sacramentHymn.number || ''}
          onChange={(e) => updateHymn('sacrament', 'number', e.target.value)}
          placeholder="Hymn number"
          className="w-full border rounded-lg p-3"
        />
        <input
          type="text"
          required
          value={sacramentHymn.title}
          onChange={(e) => updateHymn('sacrament', 'title', e.target.value)}
          placeholder="Hymn title"
          className="w-full border rounded-lg p-3"
        />
        <input
          type="hidden"
          name="sacramentHymn"
          value={JSON.stringify(sacramentHymn)}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-blue-900">
          Speakers and Musical Numbers
        </h2>
        {speakers.map((speaker) => (
          <div key={speaker.id} className="border rounded-lg p-4 space-y-3">
            <input
              type="text"
              value={speaker.name}
              onChange={(e) => updateSpeaker(speaker.id, 'name', e.target.value)}
              placeholder="Speaker or participant name"
              className="w-full border rounded-lg p-3"
            />
            <input
              type="text"
              value={speaker.topic}
              onChange={(e) =>
                updateSpeaker(speaker.id, 'topic', e.target.value)
              }
              placeholder="Topic or musical number"
              className="w-full border rounded-lg p-3"
            />
            <select
              value={speaker.type}
              onChange={(e) => updateSpeaker(speaker.id, 'type', e.target.value)}
              className="w-full border rounded-lg p-3"
            >
              <option value="speaker">Speaker</option>
              <option value="musical-number">Musical Number</option>
            </select>
            <button
              type="button"
              onClick={() =>
                setSpeakers((previous) =>
                  previous.filter((item) => item.id !== speaker.id)
                )
              }
              className="text-red-700 font-medium"
            >
              Remove
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={() =>
            setSpeakers((previous) => [
              ...previous,
              {
                id: makeId(),
                name: '',
                topic: '',
                type: 'speaker',
              },
            ])
          }
          className="text-blue-700 font-medium"
        >
          + Add Speaker / Musical Number
        </button>
        <input
          type="hidden"
          name="speakers"
          value={JSON.stringify(
            speakers.map(({ name, topic, type }) => ({ name, topic, type }))
          )}
        />
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-blue-900">Closing Hymn</h2>
        <input
          type="number"
          min="1"
          required
          value={closingHymn.number || ''}
          onChange={(e) => updateHymn('closing', 'number', e.target.value)}
          placeholder="Hymn number"
          className="w-full border rounded-lg p-3"
        />
        <input
          type="text"
          required
          value={closingHymn.title}
          onChange={(e) => updateHymn('closing', 'title', e.target.value)}
          placeholder="Hymn title"
          className="w-full border rounded-lg p-3"
        />
        <input
          type="hidden"
          name="closingHymn"
          value={JSON.stringify(closingHymn)}
        />
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-blue-900">Closing Prayer</h2>
        <input
          type="text"
          name="closingPrayer"
          defaultValue={meeting?.closingPrayer ?? ''}
          maxLength={255}
          required
          placeholder="Person offering closing prayer"
          className="w-full border rounded-lg p-3"
        />
      </section>

      <div className="pt-4 border-t">
        <button
          type="submit"
          disabled={isPending}
          className="w-full bg-blue-900 text-white font-semibold py-3 rounded-lg hover:bg-blue-800 transition-colors disabled:opacity-50"
        >
          {isPending
            ? meeting
              ? 'Updating Meeting...'
              : 'Creating Meeting...'
            : meeting
              ? 'Update Meeting'
              : 'Create Meeting'}
        </button>
      </div>
    </form>
  );
}