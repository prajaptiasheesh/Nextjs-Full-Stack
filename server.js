process.env.SERVICE = 'dashboard';

if (!process.env.LISTENING_TO_UNHANDLED_REJECTION) {
  process.on('unhandledRejection', (error) => {
    // We throw an error here to make sure the tests fail.
    // Without this, unhandled rejections in failing tests will pass and give false positives.
    const trace =
      error && error.stack
        ? error.stack
            .split('\n')
            .filter((line) => !line.includes('node_modules'))
            .join('\n')
        : error.message;
    console.error('unhandledRejection', trace);
  });

  // Avoid memory leak by adding too many listeners
  process.env.LISTENING_TO_UNHANDLED_REJECTION = 'true';
}

const basicAuth = require('express-basic-auth');
const conf = require('./next.config');
const express = require('express');
const http = require('http');
const next = require('next');
/**
 * @type {import('next-routes').default}
 */
const routes = require('next-routes')();
const { createTerminus } = require('@godaddy/terminus');
const promClient = require('prom-client');
const swStats = require('swagger-stats');

// const contentSecurityPolicy = require('./csp-options');

const { NODE_ENV, PLATFORM_ENV, PORT, VERSION, DASHBOARD_PORT, BRANCH } =
  conf.publicRuntimeConfig;

const {
  BASIC_AUTH_USER,
  BASIC_AUTH_PASSWORD,
  ADMIN_BASIC_AUTH_USERNAME,
  ADMIN_BASIC_AUTH_PASSWORD,
} = conf.serverRuntimeConfig;

const port = DASHBOARD_PORT || PORT;
const dev = NODE_ENV === 'development';

// end to end test needs to start dashboard in production mode in NODE_ENV=test
const app = next({ dev: dev, dir: __dirname, conf });

//#region user login/signup conditional routing paths

routes.add({
    name: 'user-login',
    pattern: '/login',
    page: 'login',
});

routes.add({
    name: 'global-user-login',
    pattern: '/',
    page: 'login',
});
//#endregion

routes.add({
  name: 'connect-portal-editor',
  pattern: '/connect/projects/:projectId/integrations/:integrationId/config',
  page: 'connect/portal-editor',
});

routes.add({
  name: 'connect-portal-editor-preview',
  pattern: '/connect/projects/:projectId/integrations/:integrationId/config/preview',
  page: 'connect/portal-editor',
});

routes.add({
  name: 'connect-integration-dashboard',
  pattern: '/connect/projects/:projectId',
  page: 'connect/index',
});

routes.add({
  name: 'integrations-catalog',
  pattern: '/connect/projects/:projectId/integrations/new',
  page: 'connect/integration-new',
});

routes.add({
  name: 'connect-integration',
  pattern: '/connect/projects/:projectId/integrations/:integrationId/:view?',
  page: 'connect/integration',
});

routes.add({
  name: 'project',
  pattern: '/classic/projects/:projectId',
  page: 'classic/workflow-dashboard',
});

routes.add({
  name: 'classic-task-history',
  pattern: '/classic/projects/:projectId/history',
  page: 'classic/task-history',
});

routes.add({
  name: 'connect-task-history',
  pattern: '/connect/projects/:projectId/history',
  page: 'connect/task-history/index',
});

routes.add({
  name: 'integration-list',
  pattern: '/classic/projects/:projectId/integrations',
  page: 'classic/integration-list',
});

routes.add({
  name: 'integration-new',
  pattern: '/classic/projects/:projectId/integrations/new',
  page: 'classic/integration-new',
});

routes.add({
  name: 'classic-settings',
  pattern: '/classic/projects/:projectId/settings',
  page: 'settings',
});

routes.add({
  name: 'classic-settings-environment-secrets',
  pattern: '/classic/projects/:projectId/settings/secrets',
  page: 'settings',
});

routes.add({
  name: 'classic-settings-usage-billing',
  pattern: '/classic/projects/:projectId/settings/billing',
  page: 'settings',
});

routes.add({
  name: 'classic-settings-team-members',
  pattern: '/classic/projects/:projectId/settings/team',
  page: 'settings',
});

routes.add({
  name: 'classic-settings-team-member-invite',
  pattern: '/classic/projects/:projectId/settings/team/invite',
  page: 'settings',
});

routes.add({
  name: 'classic-settings-team-member',
  pattern: '/classic/projects/:projectId/settings/team/:memberId',
  page: 'settings',
});

routes.add({
  name: 'classic-settings-account-details',
  pattern: '/classic/projects/:projectId/settings/accountDetails',
  page: 'settings',
});

// connect settings route

routes.add({
  name: 'connect-settings',
  pattern: '/connect/projects/:projectId/settings',
  page: 'settings',
});

routes.add({
  name: 'connect-settings-environment-secrets',
  pattern: '/connect/projects/:projectId/settings/secrets',
  page: 'settings',
});

routes.add({
  name: 'connect-settings-usage-billing',
  pattern: '/connect/projects/:projectId/settings/billing',
  page: 'settings',
});

routes.add({
  name: 'connect-setting-billing-choose-plan',
  pattern: '/connect/projects/:projectId/settings/billing/plans',
  page: 'settings',
});

routes.add({
  name: 'connect-setting-billing-customize-plan',
  pattern: '/connect/projects/:projectId/settings/billing/customize',
  page: 'settings',
});

routes.add({
  name: 'connect-setting-monitoring',
  pattern: '/connect/projects/:projectId/settings/monitoring',
  page: 'settings',
});

routes.add({
  name: 'connect-setting-apiKeys',
  pattern: '/connect/projects/:projectId/settings/apiKeys',
  page: 'settings',
});

// Connected User Dashboard
routes.add({
  name: 'connect-personas',
  pattern: '/connect/projects/:projectId/users',
  page: 'connect/persona',
});

routes.add({
  name: 'connect-user-dashboard-single-persona',
  pattern: '/connect/projects/:projectId/users/:personaId',
  page: 'connect/persona/persona-single',
});

// Releases Dashboard
routes.add({
  name: 'connect-releases',
  pattern: '/connect/projects/:projectId/releases',
  page: 'connect/releases',
});

routes.add({
  name: 'connect-releases-create',
  pattern: '/connect/projects/:projectId/releases/create',
  page: 'connect/releases/release-create',
});

routes.add({
  name: 'connect-releases-single',
  pattern: '/connect/projects/:projectId/releases/:releaseId',
  page: 'connect/releases/release-single',
});

//TODO : REMOVE THIS JUST FOR QA TESTING
routes.add({
  name: 'connect-setting-billing-info',
  pattern: '/connect/projects/:projectId/settings/billing/info',
  page: 'settings',
});

routes.add({
  name: 'connect-settings-team-members',
  pattern: '/connect/projects/:projectId/settings/team',
  page: 'settings',
});

routes.add({
  name: 'connect-settings-team-member-invite',
  pattern: '/connect/projects/:projectId/settings/team/invite',
  page: 'settings',
});

routes.add({
  name: 'connect-settings-team-member',
  pattern: '/connect/projects/:projectId/settings/team/:memberId',
  page: 'settings',
});

routes.add({
  name: 'connect-user-authentication',
  pattern: '/connect/projects/:projectId/settings/userAuthentication',
  page: 'settings',
});

routes.add({
  name: 'connect-settings-account-details',
  pattern: '/connect/projects/:projectId/settings/accountDetails',
  page: 'settings',
});

// app events pages
routes.add({
  name: 'app-events-list',
  pattern: '/connect/projects/:projectId/appEvents',
  page: 'connect/appEvents',
});

routes.add({
  name: 'app-event',
  pattern: '/connect/projects/:projectId/appEvents/:eventId',
  page: 'connect/appEvents/appEvents-single',
});

routes.add({
  name: 'integration-wizard',
  pattern: '/connect/projects/:projectId/wizard/:formStep?',
  page: 'connect/integration-wizard',
});

routes.add({
  name: 'onboarding-add-team-details',
  pattern: '/welcome',
  page: 'add-team-details',
});

routes.add({
  name: 'onboarding-start-tutorial',
  pattern: '/classic/get-started',
  page: 'classic/start-tutorial',
});

// Create workflow editor routes for Classic and Connect
['classic', 'connect'].forEach((appPath) => {
  routes.add({
    name: `${appPath}-projects`,
    pattern: `/${appPath}/projects`,
    page: `projects`,
  });

  routes.add({
    name: `${appPath}-workflow`,
    pattern: `/${appPath}/projects/:projectId/workflows/:workflowId`,
    page: `${appPath}/workflow`,
  });

  routes.add({
    name: `${appPath}-workflow-step`,
    pattern: `/${appPath}/projects/:projectId/workflows/:workflowId/steps/:stepId`,
    page: `${appPath}/workflow`,
  });

  routes.add({
    name: `${appPath}-workflow-step-add`,
    pattern: `/${appPath}/projects/:projectId/workflows/:workflowId/steps/:stepId/add`,
    page: `${appPath}/workflow`,
  });

  routes.add({
    name: `${appPath}-workflow-test`,
    pattern: `/${appPath}/projects/:projectId/workflows/:workflowId/test`,
    page: `${appPath}/workflow`,
  });

  routes.add({
    name: `${appPath}-version-history-list`,
    pattern: `/${appPath}/projects/:projectId/workflows/:workflowId/versions`,
    page: `${appPath}/workflow`,
  });

  routes.add({
    name: `${appPath}-version`,
    pattern: `/${appPath}/projects/:projectId/workflows/:workflowId/versions/:versionId`,
    page: `${appPath}/workflow`,
  });

  routes.add({
    name: `${appPath}-test-version`,
    pattern: `/${appPath}/projects/:projectId/workflows/:workflowId/versions/:versionId/test`,
    page: `${appPath}/workflow`,
  });

  routes.add({
    name: `${appPath}-version-step`,
    pattern: `/${appPath}/projects/:projectId/workflows/:workflowId/versions/:versionId/steps/:stepId`,
    page: `${appPath}/workflow`,
  });

  routes.add({
    name: `${appPath}-workflow-execution`,
    pattern: `/${appPath}/projects/:projectId/history/workflows/:workflowId/executions/:executionId`,
    page: 'workflow-execution',
  });
});

routes.add({
  name: 'accept-invitation',
  pattern: '/invitation/:teamId/accept/:inviteId',
  page: 'accept-invitation',
});

const handler = routes.getRequestHandler(app);

const start = new Date();
const timeSince = (date) => {
  const seconds = Math.floor((new Date() - date) / 1000);
  let interval = Math.floor(seconds / 31536000);

  if (interval > 1) {
    return interval + ' years';
  }
  interval = Math.floor(seconds / 2592000);
  if (interval > 1) {
    return interval + ' months';
  }
  interval = Math.floor(seconds / 86400);
  if (interval > 1) {
    return interval + ' days';
  }
  interval = Math.floor(seconds / 3600);
  if (interval > 1) {
    return interval + ' hours';
  }
  interval = Math.floor(seconds / 60);
  if (interval > 1) {
    return interval + ' minutes';
  }

  return Math.floor(seconds) + ' seconds';
};

const infoz = (_req, res) =>
  res.status(200).send({
    uptime: timeSince(start),
    version: VERSION,
    node_env: NODE_ENV,
    platform_env: PLATFORM_ENV,
    branch: BRANCH,
    cdn: '',
    // TODO: Replace dashboard string, with ParagonService.DASHBOARD from shared types
    service: 'dashboard',
  });

const terminusConfig = {
  healthChecks: {
    '/healthz': () => Promise.resolve(),
  },
};

async function getMetrics(_, response) {
  const metrics = await promClient.register.metrics();
  response.send(metrics);
}

app.prepare().then(() => {
  const app = express().get('/infoz', infoz);

  if (BASIC_AUTH_USER && BASIC_AUTH_PASSWORD) {
    app.use(
      basicAuth({
        users: { [BASIC_AUTH_USER]: BASIC_AUTH_PASSWORD },
        challenge: true,
      }),
    );
  } else if (!dev) {
    app.use(
      '/stats',
      basicAuth({
        users: { [ADMIN_BASIC_AUTH_USERNAME]: ADMIN_BASIC_AUTH_PASSWORD },
        challenge: true,
      }),
    );
  }

  promClient.collectDefaultMetrics({ prefix: 'dashboard' });

  app.use(
    swStats.getMiddleware({
      uriPath: '/stats/swagger',
      metricsPrefix: 'dashboard',
    }),
  );

  app.use(handler);

  createTerminus(http.createServer(app), terminusConfig).listen(port);
  console.info(`web app (${NODE_ENV}:${PLATFORM_ENV}) > listening on port: ${port}`);
});
