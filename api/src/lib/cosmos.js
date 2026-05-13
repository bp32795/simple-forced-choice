import { CosmosClient } from '@azure/cosmos';

let client;
let container;

export async function getContainer() {
  if (container) return container;

  const endpoint = process.env.COSMOS_ENDPOINT;
  const key = process.env.COSMOS_KEY;
  const databaseId = process.env.COSMOS_DATABASE || 'forcedchoice';
  const containerId = 'items';

  client = new CosmosClient({ endpoint, key });

  const { database } = await client.databases.createIfNotExists({ id: databaseId });
  const { container: c } = await database.containers.createIfNotExists({
    id: containerId,
    partitionKey: { paths: ['/pollId'] },
  });

  container = c;
  return container;
}
