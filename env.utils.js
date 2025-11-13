// NOTE: all of this is copied (and converted to JS from `@shared/types/sdk/environment`
// We need to convert it here because our webpack doesn't have typescript support yet.

exports.PLATFORM_ENV = process.env.PLATFORM_ENV
  ? process.env.PLATFORM_ENV.trim().toLowerCase()
  : 'enterprise';

exports.NODE_ENV = process.env.NODE_ENV
  ? process.env.NODE_ENV.trim().toLowerCase()
  : exports.PLATFORM_ENV === 'sandbox'
  ? 'development'
  : 'production';

exports.VERSION = process.env.VERSION ? process.env.VERSION.trim().toLowerCase() : undefined;

exports.LOG_LEVEL = process.env.NODE_ENV
  ? process.env.NODE_ENV.trim().toLowerCase()
  : exports.PLATFORM_ENV === 'enterprise'
  ? 'info'
  : 'trace';

const DOMAIN = process.env.DOMAIN ? process.env.DOMAIN.trim() : 'http://localhost';

const CONNECT_PORT = process.env.CONNECT_PORT ? process.env.CONNECT_PORT.trim() : '1707';

exports.CONNECT_PUBLIC_URL = process.env.CONNECT_PUBLIC_URL
  ? process.env.CONNECT_PUBLIC_URL.trim()
  : `${DOMAIN}:${CONNECT_PORT}`;

const HERMES_PORT = process.env.HERMES_PORT ? process.env.HERMES_PORT.trim() : '1702';

exports.HERMES_PUBLIC_URL = process.env.HERMES_PUBLIC_URL
  ? process.env.HERMES_PUBLIC_URL.trim()
  : `${DOMAIN}:${HERMES_PORT}`;

const ZEUS_PORT = process.env.ZEUS_PORT ? process.env.ZEUS_PORT.trim() : '1703';

exports.ZEUS_PUBLIC_URL = process.env.ZEUS_PUBLIC_URL
  ? process.env.ZEUS_PUBLIC_URL.trim()
  : `${DOMAIN}:${ZEUS_PORT}`;

const defaultPassportPort = process.env.PASSPORT_PORT
  ? parseInt(process.env.PASSPORT_PORT)
  : '1706';

exports.PASSPORT_PUBLIC_URL = process.env.PASSPORT_PUBLIC_URL
  ? process.env.PASSPORT_PUBLIC_URL.trim()
  : `${DOMAIN}:${defaultPassportPort}`;

exports.PASSPORT_PRODUCTION_URL = process.env.PASSPORT_PRODUCTION_URL
  ? process.env.PASSPORT_PRODUCTION_URL.trim()
  : // PARA-2800: we only want to redirect apps to use the production passport url when in non-production + enterprise environments
  !['production', 'p-m1', 'enterprise'].includes(exports.PLATFORM_ENV)
  ? 'https://passport.useparagon.com'
  : exports.PASSPORT_PUBLIC_URL;

const WORKER_PROXY_PORT = process.env.WORKER_PROXY_PORT
  ? process.env.WORKER_PROXY_PORT.trim()
  : '1703';

exports.WORKER_PROXY_PUBLIC_URL = process.env.WORKER_PROXY_PUBLIC_URL
  ? process.env.WORKER_PROXY_PUBLIC_URL.trim()
  : `${DOMAIN}:${WORKER_PROXY_PORT}`;

exports.DASHBOARD_PORT = process.env.DASHBOARD_PORT
  ? process.env.DASHBOARD_PORT.trim()
  : process.env.PORT
  ? process.env.PORT.trim()
  : '1704';

exports.DASHBOARD_PUBLIC_URL = process.env.DASHBOARD_PUBLIC_URL
  ? process.env.DASHBOARD_PUBLIC_URL.trim()
  : `${DOMAIN}:${exports.DASHBOARD_PORT}`;

exports.PORT = exports.DASHBOARD_PORT;

exports.PARAGON_INSTANCE_STATIC_IP_ADDRESSES =
  process.env.PARAGON_INSTANCE_STATIC_IP_ADDRESSES?.trim() ||
  '18.205.92.162,18.215.215.164,34.225.59.94,44.210.155.28,52.45.12.206,54.235.127.238';
exports.SSO_ENABLED =
  exports.PLATFORM_ENV === 'enterprise' && process.env.SSO_ENABLED?.trim().toLowerCase() === 'true';
exports.SSO_WORKOS_API_KEY = process.env.SSO_WORKOS_API_KEY?.trim();
exports.SSO_WORKOS_CLIENT_ID = process.env.SSO_WORKOS_CLIENT_ID?.trim();
exports.SSO_WORKOS_ORGANIZATION_ID = process.env.SSO_WORKOS_ORGANIZATION_ID?.trim();
exports.ZEUS_ACCESS_TOKEN = process.env.ZEUS_ACCESS_TOKEN?.trim() ?? process.env.LICENSE?.trim();

exports.CSP_VIOLATION_REPORT_TO_URL = process.env.CSP_VIOLATION_REPORT_TO_URL?.trim();

/**
 * @type {(rules: string) => Array<{ projectId: string; showOnlyForUserEmails: string[]; }> | undefined}
 */
function parseRestrictTaskHistoryViewRules(rules) {
  try {
    const parsedRules = JSON.parse(Buffer.from(rules, 'base64').toString('ascii'));
    if (
      Array.isArray(parsedRules) &&
      parsedRules.every(
        (rule) =>
          typeof rule.projectId === 'string' &&
          Array.isArray(rule.showOnlyForUserEmails) &&
          rule.showOnlyForUserEmails.every((email) => typeof email === 'string'),
      )
    ) {
      return parsedRules;
    }
  } catch (err) {
    console.warn(
      'RESTRICT_TASK_HISTORY_VIEW_RULES malformed, ignoring and setting to undefined',
      err,
    );
    return;
  }
}
exports.parseRestrictTaskHistoryViewRules = parseRestrictTaskHistoryViewRules;

/**
 * @type {Array<{ projectId: string; showOnlyForUserEmails: string[]; }> | undefined}
 */
exports.RESTRICT_TASK_HISTORY_VIEW_RULES = process.env.RESTRICT_TASK_HISTORY_VIEW_RULES
  ? parseRestrictTaskHistoryViewRules(process.env.RESTRICT_TASK_HISTORY_VIEW_RULES)
  : undefined;

//oauth encryption keys
exports.OAUTH_STATE_ENCRYPTION_KEY =
  process.env.OAUTH_STATE_ENCRYPTION_KEY?.trim() ??
  process.env.LICENSE?.trim() ??
  'paragon-jwt-token-dc6c511a-8e10-44db-9f4b-6deb52870aef';

exports.QA_OAUTH_STATE_ENCRYPTION_KEY =
  process.env.QA_OAUTH_STATE_ENCRYPTION_KEY?.trim() ??
  process.env.LICENSE?.trim() ??
  'paragon-jwt-token-dc6c511a-8e10-44db-9f4b-6deb52870aef';

exports.TASK_HISTORY_DISABLED = process.env.TASK_HISTORY_DISABLED?.trim().toLowerCase() === 'true';

exports.REQUEST_STEP_PAGINATION_ENABLED =
  (process.env.REQUEST_STEP_PAGINATION_ENABLED?.trim() || 'true').toLowerCase() === 'true';
