import { app } from '@azure/functions';
import { getContainer } from '../lib/cosmos.js';

app.http('getRankings', {
  methods: ['GET'],
  authLevel: 'anonymous',
  route: 'polls/{shareCode}/rankings',
  handler: async (request, context) => {
    const shareCode = request.params.shareCode;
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

    // Get all options sorted by rating
    const { resources: options } = await container.items
      .query({
        query: 'SELECT c.id, c.label, c.eloRating, c.matchesPlayed FROM c WHERE c.type = "option" AND c.pollId = @pollId ORDER BY c.eloRating DESC',
        parameters: [{ name: '@pollId', value: poll.pollId }],
      })
      .fetchAll();

    return { jsonBody: options };
  },
});
