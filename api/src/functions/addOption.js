import { app } from '@azure/functions';
import { getContainer } from '../lib/cosmos.js';
import { generateId } from '../lib/utils.js';

app.http('addOption', {
  methods: ['POST'],
  authLevel: 'anonymous',
  route: 'polls/{shareCode}/options',
  handler: async (request, context) => {
    const shareCode = request.params.shareCode;
    const body = await request.json();
    const { label } = body;

    if (!label || label.trim().length === 0) {
      return { status: 400, body: 'Label is required.' };
    }

    if (label.length > 200) {
      return { status: 400, body: 'Label must be 200 characters or less.' };
    }

    const container = await getContainer();

    // Find poll
    const { resources: polls } = await container.items
      .query({
        query: 'SELECT * FROM c WHERE c.type = "poll" AND c.shareCode = @code',
        parameters: [{ name: '@code', value: shareCode }],
      })
      .fetchAll();

    if (polls.length === 0) {
      return { status: 404, body: 'Poll not found.' };
    }

    const poll = polls[0];

    // Check option count
    const { resources: countResult } = await container.items
      .query({
        query: 'SELECT VALUE COUNT(1) FROM c WHERE c.type = "option" AND c.pollId = @pollId',
        parameters: [{ name: '@pollId', value: poll.pollId }],
      })
      .fetchAll();

    if (countResult[0] >= 100) {
      return { status: 400, body: 'Maximum 100 options reached.' };
    }

    const option = {
      id: generateId(),
      pollId: poll.pollId,
      type: 'option',
      label: label.trim(),
      eloRating: 1500,
      matchesPlayed: 0,
      addedAt: new Date().toISOString(),
    };

    await container.items.create(option);

    return {
      status: 201,
      jsonBody: { id: option.id, label: option.label, eloRating: option.eloRating },
    };
  },
});
