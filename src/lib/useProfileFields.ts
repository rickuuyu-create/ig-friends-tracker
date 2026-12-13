import { useRef, useState, type ChangeEvent, type Dispatch, type SetStateAction } from 'react';
import { applyProfile, parseProfile } from './profile';
import type { IgProfile } from './apify';

type Fields = { username: string; name: string; photoUrl: string; instagramUserId?: string };

export function useProfileFields<T extends Fields>(data: T, set: Dispatch<SetStateAction<T>>) {
  const generated = useRef<Partial<Fields>>({});
  const [fetching, setFetching] = useState(false);

  function onProfile(profile: IgProfile) {
    const next = applyProfile(data, profile);
    if (data === next) return;
    for (const key of ['name', 'photoUrl', 'instagramUserId'] as const) {
      if (!data[key] && next[key]) generated.current[key] = next[key];
    }
    set(current => applyProfile(current, profile));
  }

  function change(event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    const { name, value } = event.target;
    if (name !== 'username') {
      delete generated.current[name as keyof Fields];
      set(current => ({ ...current, [name]: value }));
      return;
    }
    const username = parseProfile(value) || value.trim().replace(/^@/, '');
    if (username.toLowerCase() === data.username.toLowerCase()) {
      set(current => ({ ...current, username }));
      return;
    }
    const previous = generated.current;
    generated.current = {};
    // Keep pre-existing fields and manual edits. Drop only untouched lookup
    // results when the user switches accounts before saving.
    set(current => {
      const next = { ...current, username };
      for (const key of ['name', 'photoUrl', 'instagramUserId'] as const) {
        if (previous[key] && current[key] === previous[key]) next[key] = '';
      }
      return next;
    });
  }

  function editField(field: 'photoUrl' | 'instagramUserId', value: string) {
    delete generated.current[field];
    set(current => ({ ...current, [field]: value }));
  }

  return { onProfile, change, editField, fetching, setFetching };
}
