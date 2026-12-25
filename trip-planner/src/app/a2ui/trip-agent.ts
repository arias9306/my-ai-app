import { HttpAgent } from '@ag-ui/client';
import { exportA2UICatalog } from '@copilotkit/angular/generative-ui';
import { createA2uiAdapter, toA2uiCatalog } from '@standard_ui/a2ui';
import { StandardUIMiddleware } from '@standard_ui/ag-ui/middleware';
import { tripUI } from './trip-ui';

export function createTripAgent(): HttpAgent {
  const agent = new HttpAgent({ url: 'http://localhost:4111/ag-ui/tripPlanner' });
  const adapter = createA2uiAdapter({ catalogs: [toA2uiCatalog(exportA2UICatalog(tripUI))] });
  agent.use(new StandardUIMiddleware({ a2uiActivities: { adapter } }));
  return agent;
}
