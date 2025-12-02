"use server";

import db from "../db";

async function getUserAgents(userId: string) {
  const agents = await db.agent.findMany({
    where: {
      userId: userId,
    },
  });

  return agents;
}

export default getUserAgents;
