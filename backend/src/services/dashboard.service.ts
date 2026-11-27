import { ROLES } from '../constants';
import * as dashboardRepository from '../repositories/dashboard.repository';
import type { DashboardStats } from '../repositories/dashboard.repository';
import type { Actor } from './ticket.service';

export async function getStats(actor: Actor): Promise<DashboardStats> {
  return dashboardRepository.getStats(
    actor.role === ROLES.AGENT ? undefined : actor.id,
  );
}
