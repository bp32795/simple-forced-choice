import { app } from '@azure/functions';
import { getContainer } from '../lib/cosmos.js';

app.http('getPoll', {
  methods: ['GET'],
  authLevel: 'anonymous',
  route: 'polls/{shareCode}',
  handler: async (request, context) => {
    const shareCode = request.params.shareCode;
    const container = await getContainer();

    // Find poll by shareCode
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

    // Count options
    const { resources: options } = await container.items
      .query({
        query: 'SELECT VALUE COUNT(1) FROM c WHERE c.type = "option" AND c.pollId = @pollId',
        parameters: [{ name: '@pollId', value: poll.pollId }],
      })
      .fetchAll();

    return {
      jsonBody: {
        id: poll.id,
        title: poll.title,
        shareCode: poll.shareCode,
        optionCount: options[0] || 0,
        createdAt: poll.createdAt,
      },
    };
  },
});
