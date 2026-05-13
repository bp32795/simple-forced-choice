import { app } from '@azure/functions';
import { getContainer } from '../lib/cosmos.js';
import { calculateElo } from '../lib/elo.js';

app.http('submitResult', {
  methods: ['POST'],
  authLevel: 'anonymous',
  route: 'polls/{shareCode}/result',
  handler: async (request, context) => {
    const shareCode = request.params.shareCode;
    const body = await request.json();
    const { matchupId, winnerId } = body;

    if (!matchupId || !winnerId) {
      return { status: 400, body: 'matchupId and winnerId are required.' };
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

    // Get the matchup
    const { resource: matchup } = await container.item(matchupId, poll.pollId).read();

    if (!matchup || matchup.type !== 'matchup') {
      return { status: 404, body: 'Matchup not found.' };
    }

    if (matchup.winnerId) {
      return { status: 400, body: 'Matchup already decided.' };
    }

    if (winnerId !== matchup.option1Id && winnerId !== matchup.option2Id) {
      return { status: 400, body: 'Winner must be one of the matchup options.' };
    }

    // Get both options
    const { resource: option1 } = await container.item(matchup.option1Id, poll.pollId).read();
    const { resource: option2 } = await container.item(matchup.option2Id, poll.pollId).read();

    if (!option1 || !option2) {
      return { status: 404, body: 'Options not found.' };
    }

    // Calculate new Elo ratings
    const aWins = winnerId === option1.id;
    const { newRatingA, newRatingB } = calculateElo(option1.eloRating, option2.eloRating, aWins);

    // Update option 1
    option1.eloRating = newRatingA;
    option1.matchesPlayed += 1;
    await container.item(option1.id, poll.pollId).replace(option1);

    // Update option 2
    option2.eloRating = newRatingB;
    option2.matchesPlayed += 1;
    await container.item(option2.id, poll.pollId).replace(option2);

    // Update matchup
    matchup.winnerId = winnerId;
    matchup.completedAt = new Date().toISOString();
    await container.item(matchup.id, poll.pollId).replace(matchup);

    return {
      jsonBody: {
        matchupId: matchup.id,
        winnerId,
        ratings: {
          [option1.id]: newRatingA,
          [option2.id]: newRatingB,
        },
      },
    };
  },
});
