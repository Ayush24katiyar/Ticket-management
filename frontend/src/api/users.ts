import { api } from './client';

export interface Agent {
  id: string;
  name: string;
}

export async function listAgents(): Promise<Agent[]> {
  const { data } = await api.get<{ data: Agent[] }>('/users/agents');
  return data.data;
}
