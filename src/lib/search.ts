import type { FriendRecord } from './api';

type Searchable = Pick<FriendRecord, 'username' | 'name' | 'notes'> &
  Partial<Pick<FriendRecord, 'tags' | 'occasion' | 'location' | 'usernameHistory'>>;

const normalize = (value: string) => value.normalize('NFKC').toLowerCase();

export function matchesFriend(friend: Searchable, search: string): boolean {
  const query = normalize(search.trim());
  if (!query) return true;
  const handles = [friend.username, ...(friend.usernameHistory || '').split(',')].filter(Boolean);
  if (handles.some(handle => normalize('@' + handle.trim()).includes(query))) return true;
  return [friend.name, friend.tags, friend.occasion, friend.location, friend.notes]
    .some(value => !!value && normalize(value).includes(query));
}

// Only surface a note while the user is explicitly searching for its text.
export function matchingNote(notes: string, search: string): string {
  if (!search || !notes) return '';
  const query = normalize(search.trim());
  if (!query) return '';
  const line = notes.split(/\r?\n/).find(line => normalize(line).includes(query));
  if (!line) return '';
  const text = line.normalize('NFKC');
  const position = text.toLowerCase().indexOf(query);
  const characters = Array.from(text);
  const start = Math.max(0, Array.from(text.slice(0, position)).length - 14);
  const excerpt = characters.slice(start, start + 80).join('').trim();
  return (start ? '…' : '') + excerpt + (start + 80 < characters.length ? '…' : '');
}
