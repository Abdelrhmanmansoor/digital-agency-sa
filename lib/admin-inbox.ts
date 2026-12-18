import { cache } from 'react';
import { messagesDB } from '@/lib/db';
import { inboxResult } from '@/lib/admin-inbox-display';
export const readInbox = cache(async () => inboxResult(await messagesDB.readInbox()));
