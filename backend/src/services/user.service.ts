import * as userRepository from '../repositories/user.repository';

export interface AgentSummary {
  id: string;
  name: string;
}

export async function listAgents(): Promise<AgentSummary[]> {
  const agents = await userRepository.findAgents();
  return agents.map((agent) => ({ id: agent.id, name: agent.name }));
}
