import { app } from '@azure/functions';
import { getContainer } from '../lib/cosmos.js';
import { generateId, generateShareCode } from '../lib/utils.js';

app.http('createPoll', {
  methods: ['POST'],
  authLevel: 'anonymous',
  route: 'polls',
  handler: async (request, context) => {
    const body = await request.json();
    const { title, options } = body;

    if (!title || !options || !Array.isArray(options) || options.length < 2) {
      return { status: 400, body: 'Title and at least 2 options are required.' };
    }

    if (title.length > 200 || options.some(o => o.length > 200)) {
      return { status: 400, body: 'Title and options must be 200 characters or less.' };
    }

    if (options.length > 100) {
      return { status: 400, body: 'Maximum 100 options allowed.' };
    }

    const container = await getContainer();
    const pollId = generateId();
    const shareCode = generateShareCode();

    const poll = {
      id: pollId,
      pollId,
      type: 'poll',
      title: title.trim(),
      shareCode,
      createdAt: new Date().toISOString(),
    };

    await container.items.create(poll);

    const optionDocs = options.map(label => ({
      id: generateId(),
      pollId,
      type: 'option',
      label: label.trim(),
      eloRating: 1500,
      matchesPlayed: 0,
      addedAt: new Date().toISOString(),
    }));

    for (const opt of optionDocs) {
      await container.items.create(opt);
    }

    return {
      status: 201,
      jsonBody: { id: pollId, shareCode, title: poll.title, optionCount: options.length },
    };
  },
});
