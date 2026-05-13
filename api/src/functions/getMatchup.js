import { app } from '@azure/functions';
import { getContainer } from '../lib/cosmos.js';
import { generateId } from '../lib/utils.js';

app.http('getMatchup', {
  methods: ['GET'],
  authLevel: 'anonymous',
  route: 'polls/{shareCode}/matchup',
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

    // Get all options
    const { resources: options } = await container.items
      .query({
        query: 'SELECT * FROM c WHERE c.type = "option" AND c.pollId = @pollId',
        parameters: [{ name: '@pollId', value: poll.pollId }],
      })
      .fetchAll();

    if (options.length < 2) {
      return { status: 400, body: 'Not enough options for a matchup.' };
    }

    // Adaptive pairing: prioritize options with fewer matches, then closest ratings
    // Sort by matches played ascending, then pick the best pair
    const sorted = [...options].sort((a, b) => a.matchesPlayed - b.matchesPlayed);

    let bestPair = null;
    let bestScore = Infinity;

    // Weighted selection: options with fewer matches get priority
    // Pick from the bottom half (least played), then find closest rating match
    const candidatePool = sorted.slice(0, Math.max(2, Math.ceil(sorted.length * 0.6)));

    for (let i = 0; i < candidatePool.length; i++) {
      for (let j = i + 1; j < options.length; j++) {
        const other = candidatePool[i].id === options[j].id ? null : options[j];
        if (!other || other.id === candidatePool[i].id) continue;

        const ratingDiff = Math.abs(candidatePool[i].eloRating - other.eloRating);
        const matchDiff = candidatePool[i].matchesPlayed + other.matchesPlayed;
        // Score: prefer low total matches and close ratings
        const score = matchDiff * 50 + ratingDiff + Math.random() * 100;

        if (score < bestScore) {
          bestScore = score;
          bestPair = [candidatePool[i], other];
        }
      }
    }

    if (!bestPair) {
      // Fallback: random pair
      const shuffled = [...options].sort(() => Math.random() - 0.5);
      bestPair = [shuffled[0], shuffled[1]];
    }

    // Randomize order so option1 isn't always the lower-rated one
    if (Math.random() > 0.5) {
      bestPair.reverse();
    }

    const matchup = {
      id: generateId(),
      pollId: poll.pollId,
      type: 'matchup',
      option1Id: bestPair[0].id,
      option2Id: bestPair[1].id,
      winnerId: null,
      createdAt: new Date().toISOString(),
    };

    await container.items.create(matchup);

    return {
      jsonBody: {
        id: matchup.id,
        option1: { id: bestPair[0].id, label: bestPair[0].label },
        option2: { id: bestPair[1].id, label: bestPair[1].label },
      },
    };
  },
});
