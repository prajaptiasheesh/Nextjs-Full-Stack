// Next.JS doesn't detect file changes in Docker volumes, so we have to have it poll.
const path = require('path');
const TsconfigPathsPlugin = require('tsconfig-paths-webpack-plugin');

// we only want to use the plugins if not on production server
// NODE_ENV is usually set to production, even on dev and staging
// so we can have the same environment to test things in
// this allows us to test the app in sandbox, dev, and staging with NODE_ENV = production
// while still getting full sourcemaps for debugging

// TODO(PARA-1478): get dashboard environment variables from `@shared/types/sdk/environment`
const {
  // general microservices config
  PLATFORM_ENV,
  NODE_ENV,
  VERSION,
  LOG_LEVEL,

  // networking / boot config
  CONNECT_PUBLIC_URL,
  HERMES_PUBLIC_URL,
  PASSPORT_PUBLIC_URL,
  WORKER_PROXY_PUBLIC_URL,
  ZEUS_PUBLIC_URL,
  DASHBOARD_PUBLIC_URL,
  DASHBOARD_PORT,
  PORT,
  PASSPORT_PRODUCTION_URL,
  PARAGON_INSTANCE_STATIC_IP_ADDRESSES,

  //oauth encryption env vars
  OAUTH_STATE_ENCRYPTION_KEY,
  QA_OAUTH_STATE_ENCRYPTION_KEY,

  // zeus access token used only in server side apis method to call zeus admin endpoint
  ZEUS_ACCESS_TOKEN,

  //sso related env vars
  SSO_ENABLED,
  SSO_WORKOS_API_KEY,
  SSO_WORKOS_CLIENT_ID,
  SSO_WORKOS_ORGANIZATION_ID,

  // PARA-7545: Task History execution data hide flag
  RESTRICT_TASK_HISTORY_VIEW_RULES,

  //feature flags
  REQUEST_STEP_PAGINATION_ENABLED,
} = require('./env.utils');
const {
  // general microservices config
  BRANCH,
  GIT_SHA,
  SENTRY_DSN,
  HTTP_PROXY,

  ADMIN_BASIC_AUTH_USERNAME,
  ADMIN_BASIC_AUTH_PASSWORD,
  LICENSE,
  PASSWORD_VALIDATION_ENABLED,
  RELEASE_ENVIRONMENT_ENABLED,

  // (not networking / boot) dashboard specific config
  BASIC_AUTH_USER,
  BASIC_AUTH_PASSWORD,
  CDN_PUBLIC_URL,
  VERIFY_EMAIL_ENABLED,
  TASK_HISTORY_DISABLED,

  // 3rd party services config
  INTERCOM_APP_ID,
  GOOGLE_ANALYTICS_TRACKING_ID,
  STRIPE_PUBLIC_KEY,
  GOOGLE_TAG_MANAGER_ID,
  COOKIE_CONSENT_SDK_ID,

  // not exposed as env vars; just used to determine whether onboarding is supported
  ONBOARDING_POSTGRES_HOST,
  ONBOARDING_POSTGRES_PORT,
  ONBOARDING_POSTGRES_USERNAME,
  ONBOARDING_POSTGRES_PASSWORD,
  ONBOARDING_POSTGRES_DATABASE,

  // The dashboard needs the client secrets to determine which actions are supported.
  // Some actions, like AirTable or Google Sheets, require app-level credentials.
  ADOBEACROBATSIGN_CLIENT_ID,
  ADOBEACROBATSIGN_CLIENT_SECRET,
  ADP_WORKFORCE_NOW_CLIENT_ID,
  ADP_WORKFORCE_NOW_CLIENT_SECRET,
  AIRTABLE_OAUTH_CLIENT_ID,
  AIRTABLE_OAUTH_CLIENT_SECRET,
  AIRTABLE_CLIENT_SECRET,
  ASANA_CLIENT_ID,
  ASANA_CLIENT_SECRET,
  AZURE_DEVOPS_CLIENT_ID,
  AZURE_DEVOPS_CLIENT_SECRET,
  BAMBOO_HR_APPLICATION_KEY,
  BAMBOO_HR_CLIENT_ID,
  BAMBOO_HR_CLIENT_SECRET,
  BIGQUERY_CLIENT_ID,
  BIGQUERY_CLIENT_SECRET,
  BOX_CLIENT_ID,
  BOX_CLIENT_SECRET,
  CALENDLY_CLIENT_ID,
  CALENDLY_CLIENT_SECRET,
  CLICKUP_CLIENT_ID,
  CLICKUP_CLIENT_SECRET,
  CONFLUENCE_CLIENT_ID,
  CONFLUENCE_CLIENT_SECRET,
  DOCUSIGN_DEVELOPMENT_INTEGRATION_KEY,
  DOCUSIGN_DEVELOPMENT_SECRET_KEY,
  DOCUSIGN_INTEGRATION_KEY,
  DOCUSIGN_SECRET_KEY,
  DROPBOX_CLIENT_ID,
  DROPBOX_CLIENT_SECRET,
  DROPBOX_SIGN_CLIENT_ID,
  DROPBOX_SIGN_CLIENT_SECRET,
  DYNAMICS_365_FINANCE_CLIENT_ID,
  DYNAMICS_365_FINANCE_CLIENT_SECRET,
  DYNAMICS_BUSINESS_CENTRAL_CLIENT_ID,
  DYNAMICS_BUSINESS_CENTRAL_CLIENT_SECRET,
  ELOQUA_CLIENT_ID,
  ELOQUA_CLIENT_SECRET,
  FACEBOOK_CLIENT_ID,
  FACEBOOK_CLIENT_SECRET,
  FACEBOOK_PAGES_CLIENT_ID,
  FACEBOOK_PAGES_CLIENT_SECRET,
  FIGMA_CLIENT_ID,
  FIGMA_CLIENT_SECRET,
  FRONT_CLIENT_ID,
  FRONT_CLIENT_SECRET,
  GITHUB_CLIENT_ID,
  GITHUB_CLIENT_SECRET,
  GITHUB_WEBHOOK_SECRET,
  GONG_CLIENT_ID,
  GONG_CLIENT_SECRET,
  GOOGLE_ADS_CLIENT_ID,
  GOOGLE_ADS_CLIENT_SECRET,
  GOOGLE_ADS_DEVELOPER_TOKEN,
  GOOGLE_AD_MANAGER_CLIENT_ID,
  GOOGLE_AD_MANAGER_CLIENT_SECRET,
  GOOGLE_ANALYTICS_GA4_CLIENT_ID,
  GOOGLE_ANALYTICS_GA4_CLIENT_SECRET,
  GOOGLE_CLIENT_ID,
  GOOGLE_CLIENT_SECRET,
  GUSTO_CLIENT_ID,
  GUSTO_CLIENT_SECRET,
  GUSTO_DEMO_CLIENT_ID,
  GUSTO_DEMO_CLIENT_SECRET,
  HEADWAY_ACCOUNT_ID,
  HUBSPOT_CLIENT_ID,
  HUBSPOT_CLIENT_SECRET,
  IMANAGE_CLIENT_ID,
  IMANAGE_CLIENT_SECRET,
  INTERCOM_CLIENT_ID,
  INTERCOM_CLIENT_SECRET,
  JIRA_CLIENT_ID,
  JIRA_CLIENT_SECRET,
  KEAP_CLIENT_ID,
  KEAP_CLIENT_SECRET,
  LEVER_CLIENT_ID,
  LEVER_CLIENT_SECRET,
  LEVER_SANDBOX_CLIENT_ID,
  LEVER_SANDBOX_CLIENT_SECRET,
  LINEAR_CLIENT_ID,
  LINEAR_CLIENT_SECRET,
  LINKEDIN_CLIENT_ID,
  LINKEDIN_CLIENT_SECRET,
  MAILCHIMP_CLIENT_ID,
  MAILCHIMP_CLIENT_SECRET,
  MICROSOFT_DYNAMICS_CLIENT_ID,
  MICROSOFT_DYNAMICS_CLIENT_SECRET,
  MICROSOFT_EXCEL_CLIENT_ID,
  MICROSOFT_EXCEL_CLIENT_SECRET,
  MICROSOFT_TEAMS_BOT_ID,
  MICROSOFT_TEAMS_CLIENT_ID,
  MICROSOFT_TEAMS_CLIENT_SECRET,
  MIRO_CLIENT_ID,
  MIRO_CLIENT_SECRET,
  NETSUITE_CLIENT_ID,
  NETSUITE_CLIENT_SECRET,
  NOTION_CLIENT_ID,
  NOTION_CLIENT_SECRET,
  ONEDRIVE_CLIENT_ID,
  ONEDRIVE_CLIENT_SECRET,
  ONENOTE_CLIENT_ID,
  ONENOTE_CLIENT_SECRET,
  OUTLOOK_CLIENT_ID,
  OUTLOOK_CLIENT_SECRET,
  OUTREACH_CLIENT_ID,
  OUTREACH_CLIENT_SECRET,
  PARDOT_CLIENT_ID,
  PARDOT_CLIENT_SECRET,
  PIPEDRIVE_CLIENT_ID,
  PIPEDRIVE_CLIENT_SECRET,
  POWER_BI_CLIENT_ID,
  POWER_BI_CLIENT_SECRET,
  QUICKBOOKS_CLIENT_ID,
  QUICKBOOKS_CLIENT_ID_SANDBOX,
  QUICKBOOKS_CLIENT_SECRET,
  QUICKBOOKS_CLIENT_SECRET_SANDBOX,
  SAGE_ACCOUNTING_CLIENT_ID,
  SAGE_ACCOUNTING_CLIENT_SECRET,
  SAGE_INTACCT_SENDER_ID,
  SAGE_INTACCT_SENDER_PASSWORD,
  SALESFORCE_CLIENT_ID,
  SALESFORCE_CLIENT_SECRET,
  SALESLOFT_CLIENT_ID,
  SALESLOFT_CLIENT_SECRET,
  SHAREPOINT_CLIENT_ID,
  SHAREPOINT_CLIENT_SECRET,
  SHOPIFY_CLIENT_ID,
  SHOPIFY_CLIENT_SECRET,
  SEGMENT_ANALYTICS_JS_WRITE_KEY,
  SNOWFLAKE_CLIENT_ID,
  SNOWFLAKE_CLIENT_SECRET,
  SLACK_APP_CLIENT_ID,
  SLACK_APP_SECRET_ID,
  TIKTOK_ADS_CLIENT_ID,
  TIKTOK_ADS_CLIENT_SECRET,
  TODOIST_CLIENT_ID,
  TODOIST_CLIENT_SECRET,
  TRELLO_APP_NAME,
  TWITTER_CONSUMER_API_KEY,
  TWITTER_CONSUMER_SECRET_KEY,
  VANTA_CLIENT_ID,
  VANTA_CLIENT_SECRET,
  XERO_CLIENT_ID,
  XERO_CLIENT_SECRET,
  ZENDESK_CLIENT_ID,
  ZENDESK_CLIENT_SECRET,
  ZENDESK_SELL_CLIENT_ID,
  ZENDESK_SELL_CLIENT_SECRET,
  ZENDESK_SUB_DOMAIN,
  ZOHO_CRM_CLIENT_ID,
  ZOHO_CRM_CLIENT_SECRET,
  ZOHOPEOPLE_CLIENT_ID,
  ZOHOPEOPLE_CLIENT_SECRET,
  ZOOM_CLIENT_ID,
  ZOOM_CLIENT_SECRET,
  ZOOM_WEBHOOK_CLIENT_SECRET,
} = process.env;

if (SSO_ENABLED && (!SSO_WORKOS_API_KEY || !SSO_WORKOS_CLIENT_ID || !SSO_WORKOS_ORGANIZATION_ID)) {
  const missingSSOVariableNames = Object.entries({
    SSO_WORKOS_API_KEY,
    SSO_WORKOS_CLIENT_ID,
    SSO_WORKOS_ORGANIZATION_ID,
  })
    .filter(([key, value]) => !value)
    .map(([key, _]) => key);

  throw new Error(`${[missingSSOVariableNames].join(',')} are missing for sso login flow.`);
}

const isDevMode = !['production', 'enterprise'].includes(PLATFORM_ENV);

const generateBuildId = () => {
  const buildId = VERSION || GIT_SHA || '';
  return buildId
    .replace(/refs\/heads\/([a-zA-Z0-9 _-]+)\w+\//g, '')
    .replace(new RegExp('/', 'g'), '')
    .replace(new RegExp('/[W_]+/g', 'g'), '');
};

const buildId = generateBuildId();

const nextConfig = {
  distDir: '_next',
  generateBuildId,
  /**
   * @since PARA-3723 - Replace @zeit/next-source-maps with Next config option
   * Source maps in prod for Sentry/internal debugging. Does not contain un-minified source.
   */
  productionBrowserSourceMaps: true,
  /**
   * build failing with error "Multiple assets emit different content to the same filename ../main.js.nft.json"
   * https://github.com/vercel/next.js/issues/31692
   */
  // outputFileTracing: false,
  experimental: {
    /**
     * with next 12 "esmExternals" is true by default, which cause import errors on dasbhoard
     * https://nextjs.org/blog/next-11-1#es-modules-support
     * https://github.com/vercel/next.js/discussions/27876
     * so setting this off (though errors not occuring on local env)
     */
    // esmExternals: 'loose',
    typedEnv: true,
  },
  turbopack: {},
  typescript: {
    ignoreBuildErrors: false,
  },
  webpack: (config, { isServer, webpack }) => {
    config.resolve.symlinks = false;
    // per the logic above, we don't want to minify our code in dev
    if (isDevMode) {
      config.optimization.minimize = false;
      config.optimization.minimizer = [];
      config.mode = 'development';
    }

    // ignore tests folders
    config.plugins.push(
      new webpack.IgnorePlugin({
        resourceRegExp: /.*/,
        contextRegExp: /__tests__/,
      }),
    );

    // this will be used to load css modules from files other than _app.tsx
    // https://nextjs.org/docs/messages/css-global
    // code took from https://github.com/bem/next-global-css/blob/8b32c6b1c1eab44c234d8bcbeadbcfd735edb784/lib/index.js#L31
    for (const rule of config.module.rules) {
      if (rule.oneOf) {
        for (const oneOfRule of rule.oneOf) {
          if (Array.isArray(oneOfRule.use)) {
            let foundCssRule = false;
            for (const moduleLoader of oneOfRule.use) {
              if (!moduleLoader.loader) {
              } else if (
                moduleLoader.loader.includes('css-loader') &&
                !moduleLoader.loader.includes('postcss-loader')
              ) {
                foundCssRule = true;
                break;
              }
            }
            if (foundCssRule) {
              delete oneOfRule.issuer;
            }
          }
        }
      }
    }

    config.module.rules.push({
      test: /\.ttf$/,
      type: 'asset/resource',
    });

    if (!isServer) {
      config.resolve.alias['fs'] = '@shared/utils/sdk/noop/fs';
      config.resolve.alias['js-yaml'] = '@shared/utils/sdk/noop/js-yaml';
      config.resolve.alias['@sentry/node'] = '@sentry/browser';
      config.resolve.alias['crypto'] = 'crypto-browserify';
      config.resolve.alias['stream'] = 'stream-browserify';
      config.resolve.fallback = {
        fs: false,
        net: false,
        tls: false,
        vm: false,
        timers: false,
        http: false,
        https: false,
        zlib: false,
      };
    }

    config.resolve.plugins.push(
      new TsconfigPathsPlugin({
        configFile: process.env.NODE_ENV !== 'production' ? 'tsconfig.json' : 'tsconfig.prod.json',
      }),
    );

    if(isDevMode) {
      config.watch = true;
      // config.watchOptions = {
      //   ...config.watchOptions,
      //   aggregateTimeout: 300,
      //   poll: 1000,
      // };
    }

    return config;
  },
  eslint: {
    // as we are linting while committing and on ci
    ignoreDuringBuilds: true,
  },
  // watchOptions: {
  //   pollIntervalMs: 1000,
  // },
  publicRuntimeConfig: {
    BUILD_ID: buildId,
    SENTRY_DSN: (SENTRY_DSN || '').trim(),
    HTTP_PROXY: (HTTP_PROXY || '').trim(),
    CDN_PUBLIC_URL: '',
    ENDPOINT_TRIGGER_BASE_URL: (`${HERMES_PUBLIC_URL}/triggers` || '').trim(),
    HERMES_PUBLIC_URL: (HERMES_PUBLIC_URL || '').trim(),
    CONNECT_PUBLIC_URL: (CONNECT_PUBLIC_URL || '').trim(),
    PASSPORT_PUBLIC_URL: (PASSPORT_PUBLIC_URL || '').trim(),
    PASSPORT_PRODUCTION_URL: (PASSPORT_PRODUCTION_URL || '').trim(),
    WORKER_PROXY_PUBLIC_URL: (WORKER_PROXY_PUBLIC_URL || '').trim(),
    ZEUS_PUBLIC_URL: (ZEUS_PUBLIC_URL || '').trim(),
    LOG_LEVEL: (LOG_LEVEL || '').trim(),
    BRANCH: (BRANCH || '').trim(),
    NODE_ENV: (NODE_ENV || '').trim(),
    /**
     * @typedef {import('./shared/types/environment/enums').PLATFORM_ENV} PLATFORM_ENV_TYPE
     * @type {PLATFORM_ENV_TYPE}
     */
    PLATFORM_ENV: (PLATFORM_ENV || '').trim(),
    VERSION: (VERSION || '').trim(),
    DASHBOARD_PORT: (DASHBOARD_PORT || '').trim(),
    PORT: (PORT || '').trim(),
    DASHBOARD_PUBLIC_URL: (DASHBOARD_PUBLIC_URL || '').trim(),
    INTERCOM_APP_ID: (INTERCOM_APP_ID || '').trim(),
    GOOGLE_ANALYTICS_TRACKING_ID: (GOOGLE_ANALYTICS_TRACKING_ID || '').trim(),
    COOKIE_CONSENT_SDK_ID: (COOKIE_CONSENT_SDK_ID || '').trim(),
    HEADWAY_ACCOUNT_ID: (HEADWAY_ACCOUNT_ID || '').trim(),
    SEGMENT_ANALYTICS_JS_WRITE_KEY: (SEGMENT_ANALYTICS_JS_WRITE_KEY || '').trim(),
    ONBOARDING_SUPPORTED: Boolean(
      ONBOARDING_POSTGRES_HOST &&
        ONBOARDING_POSTGRES_DATABASE &&
        ONBOARDING_POSTGRES_USERNAME &&
        ONBOARDING_POSTGRES_PASSWORD &&
        ONBOARDING_POSTGRES_PORT,
    ),
    STRIPE_PUBLIC_KEY: (STRIPE_PUBLIC_KEY || '').trim(),
    GOOGLE_TAG_MANAGER_ID: (GOOGLE_TAG_MANAGER_ID || '').trim(),
    PARAGON_INSTANCE_STATIC_IP_ADDRESSES,
    SSO_ENABLED,
    PASSWORD_VALIDATION_ENABLED: Boolean(PASSWORD_VALIDATION_ENABLED === 'true'),
    VERIFY_EMAIL_ENABLED: Boolean(VERIFY_EMAIL_ENABLED === 'true'),
    RELEASE_ENVIRONMENT_ENABLED: Boolean(RELEASE_ENVIRONMENT_ENABLED === 'true'),
    REQUEST_STEP_PAGINATION_ENABLED,
    RESTRICT_TASK_HISTORY_VIEW_RULES,
    TASK_HISTORY_DISABLED,
  },
  serverRuntimeConfig: {
    // integration variables -----------------------------------------------------------------------------------
    ADOBEACROBATSIGN_CLIENT_ID: (ADOBEACROBATSIGN_CLIENT_ID || '').trim(),
    ADOBEACROBATSIGN_CLIENT_SECRET: (ADOBEACROBATSIGN_CLIENT_SECRET || '').trim(),
    ADP_WORKFORCE_NOW_CLIENT_ID: (ADP_WORKFORCE_NOW_CLIENT_ID || '').trim(),
    ADP_WORKFORCE_NOW_CLIENT_SECRET: (ADP_WORKFORCE_NOW_CLIENT_SECRET || '').trim(),
    AIRTABLE_OAUTH_CLIENT_ID: (AIRTABLE_OAUTH_CLIENT_ID || '').trim(),
    AIRTABLE_OAUTH_CLIENT_SECRET: (AIRTABLE_OAUTH_CLIENT_SECRET || '').trim(),
    AIRTABLE_CLIENT_SECRET: (AIRTABLE_CLIENT_SECRET || '').trim(),
    ASANA_CLIENT_ID: (ASANA_CLIENT_ID || '').trim(),
    ASANA_CLIENT_SECRET: (ASANA_CLIENT_SECRET || '').trim(),
    AZURE_DEVOPS_CLIENT_ID: (AZURE_DEVOPS_CLIENT_ID || '').trim(),
    AZURE_DEVOPS_CLIENT_SECRET: (AZURE_DEVOPS_CLIENT_SECRET || '').trim(),
    BAMBOO_HR_APPLICATION_KEY: (BAMBOO_HR_APPLICATION_KEY || '').trim(),
    BAMBOO_HR_CLIENT_ID: (BAMBOO_HR_CLIENT_ID || '').trim(),
    BAMBOO_HR_CLIENT_SECRET: (BAMBOO_HR_CLIENT_SECRET || '').trim(),
    BIGQUERY_CLIENT_ID: (BIGQUERY_CLIENT_ID || '').trim(),
    BIGQUERY_CLIENT_SECRET: (BIGQUERY_CLIENT_SECRET || '').trim(),
    BOX_CLIENT_ID: (BOX_CLIENT_ID || '').trim(),
    BOX_CLIENT_SECRET: (BOX_CLIENT_SECRET || '').trim(),
    CALENDLY_CLIENT_ID: (CALENDLY_CLIENT_ID || '').trim(),
    CALENDLY_CLIENT_SECRET: (CALENDLY_CLIENT_SECRET || '').trim(),
    CONFLUENCE_CLIENT_ID: (CONFLUENCE_CLIENT_ID || '').trim(),
    CONFLUENCE_CLIENT_SECRET: (CONFLUENCE_CLIENT_SECRET || '').trim(),
    CLICKUP_CLIENT_ID: (CLICKUP_CLIENT_ID || '').trim(),
    CLICKUP_CLIENT_SECRET: (CLICKUP_CLIENT_SECRET || '').trim(),
    DOCUSIGN_DEVELOPMENT_INTEGRATION_KEY: (DOCUSIGN_DEVELOPMENT_INTEGRATION_KEY || '').trim(),
    DOCUSIGN_DEVELOPMENT_SECRET_KEY: (DOCUSIGN_DEVELOPMENT_SECRET_KEY || '').trim(),
    DOCUSIGN_INTEGRATION_KEY: (DOCUSIGN_INTEGRATION_KEY || '').trim(),
    DOCUSIGN_SECRET_KEY: (DOCUSIGN_SECRET_KEY || '').trim(),
    DROPBOX_CLIENT_ID: (DROPBOX_CLIENT_ID || '').trim(),
    DROPBOX_CLIENT_SECRET: (DROPBOX_CLIENT_SECRET || '').trim(),
    DROPBOX_SIGN_CLIENT_ID: (DROPBOX_SIGN_CLIENT_ID || '').trim(),
    DROPBOX_SIGN_CLIENT_SECRET: (DROPBOX_SIGN_CLIENT_SECRET || '').trim(),
    DYNAMICS_365_FINANCE_CLIENT_ID: (DYNAMICS_365_FINANCE_CLIENT_ID || '').trim(),
    DYNAMICS_365_FINANCE_CLIENT_SECRET: (DYNAMICS_365_FINANCE_CLIENT_SECRET || '').trim(),
    DYNAMICS_BUSINESS_CENTRAL_CLIENT_ID: (DYNAMICS_BUSINESS_CENTRAL_CLIENT_ID || '').trim(),
    DYNAMICS_BUSINESS_CENTRAL_CLIENT_SECRET: (DYNAMICS_BUSINESS_CENTRAL_CLIENT_SECRET || '').trim(),
    ELOQUA_CLIENT_ID: (ELOQUA_CLIENT_ID || '').trim(),
    ELOQUA_CLIENT_SECRET: (ELOQUA_CLIENT_SECRET || '').trim(),
    FACEBOOK_CLIENT_ID: (FACEBOOK_CLIENT_ID || '').trim(),
    FACEBOOK_CLIENT_SECRET: (FACEBOOK_CLIENT_SECRET || '').trim(),
    FACEBOOK_PAGES_CLIENT_ID: (FACEBOOK_PAGES_CLIENT_ID || '').trim(),
    FACEBOOK_PAGES_CLIENT_SECRET: (FACEBOOK_PAGES_CLIENT_SECRET || '').trim(),
    FIGMA_CLIENT_ID: (FIGMA_CLIENT_ID || '').trim(),
    FIGMA_CLIENT_SECRET: (FIGMA_CLIENT_SECRET || '').trim(),
    FRONT_CLIENT_ID: (FRONT_CLIENT_ID || '').trim(),
    FRONT_CLIENT_SECRET: (FRONT_CLIENT_SECRET || '').trim(),
    GITHUB_CLIENT_ID: (GITHUB_CLIENT_ID || '').trim(),
    GITHUB_CLIENT_SECRET: (GITHUB_CLIENT_SECRET || '').trim(),
    GITHUB_WEBHOOK_SECRET: (GITHUB_WEBHOOK_SECRET || '').trim(),
    GOOGLE_AD_MANAGER_CLIENT_ID: (GOOGLE_AD_MANAGER_CLIENT_ID || '').trim(),
    GOOGLE_AD_MANAGER_CLIENT_SECRET: (GOOGLE_AD_MANAGER_CLIENT_SECRET || '').trim(),
    GOOGLE_ADS_CLIENT_ID: (GOOGLE_ADS_CLIENT_ID || '').trim(),
    GOOGLE_ADS_CLIENT_SECRET: (GOOGLE_ADS_CLIENT_SECRET || '').trim(),
    GOOGLE_ADS_DEVELOPER_TOKEN: (GOOGLE_ADS_DEVELOPER_TOKEN || '').trim(),
    GOOGLE_CLIENT_ID: (GOOGLE_CLIENT_ID || '').trim(),
    GOOGLE_CLIENT_SECRET: (GOOGLE_CLIENT_SECRET || '').trim(),
    GOOGLE_ANALYTICS_GA4_CLIENT_ID: (GOOGLE_ANALYTICS_GA4_CLIENT_ID || '').trim(),
    GOOGLE_ANALYTICS_GA4_CLIENT_SECRET: (GOOGLE_ANALYTICS_GA4_CLIENT_SECRET || '').trim(),
    GONG_CLIENT_ID: (GONG_CLIENT_ID || '').trim(),
    GONG_CLIENT_SECRET: (GONG_CLIENT_SECRET || '').trim(),
    GUSTO_CLIENT_ID: (GUSTO_CLIENT_ID || '').trim(),
    GUSTO_CLIENT_SECRET: (GUSTO_CLIENT_SECRET || '').trim(),
    GUSTO_DEMO_CLIENT_ID: (GUSTO_DEMO_CLIENT_ID || '').trim(),
    GUSTO_DEMO_CLIENT_SECRET: (GUSTO_DEMO_CLIENT_SECRET || '').trim(),
    HUBSPOT_CLIENT_ID: (HUBSPOT_CLIENT_ID || '').trim(),
    HUBSPOT_CLIENT_SECRET: (HUBSPOT_CLIENT_SECRET || '').trim(),
    IMANAGE_CLIENT_ID: (IMANAGE_CLIENT_ID || '').trim(),
    IMANAGE_CLIENT_SECRET: (IMANAGE_CLIENT_SECRET || '').trim(),
    INTERCOM_CLIENT_ID: (INTERCOM_CLIENT_ID || '').trim(),
    INTERCOM_CLIENT_SECRET: (INTERCOM_CLIENT_SECRET || '').trim(),
    JIRA_CLIENT_ID: (JIRA_CLIENT_ID || '').trim(),
    JIRA_CLIENT_SECRET: (JIRA_CLIENT_SECRET || '').trim(),
    KEAP_CLIENT_ID: (KEAP_CLIENT_ID || '').trim(),
    KEAP_CLIENT_SECRET: (KEAP_CLIENT_SECRET || '').trim(),
    LEVER_CLIENT_ID: (LEVER_CLIENT_ID || '').trim(),
    LEVER_CLIENT_SECRET: (LEVER_CLIENT_SECRET || '').trim(),
    LEVER_SANDBOX_CLIENT_ID: (LEVER_SANDBOX_CLIENT_ID || '').trim(),
    LEVER_SANDBOX_CLIENT_SECRET: (LEVER_SANDBOX_CLIENT_SECRET || '').trim(),
    LINEAR_CLIENT_ID: (LINEAR_CLIENT_ID || '').trim(),
    LINEAR_CLIENT_SECRET: (LINEAR_CLIENT_SECRET || '').trim(),
    LINKEDIN_CLIENT_ID: (LINKEDIN_CLIENT_ID || '').trim(),
    LINKEDIN_CLIENT_SECRET: (LINKEDIN_CLIENT_SECRET || '').trim(),
    MAILCHIMP_CLIENT_ID: (MAILCHIMP_CLIENT_ID || '').trim(),
    MAILCHIMP_CLIENT_SECRET: (MAILCHIMP_CLIENT_SECRET || '').trim(),
    MICROSOFT_DYNAMICS_CLIENT_ID: (MICROSOFT_DYNAMICS_CLIENT_ID || '').trim(),
    MICROSOFT_DYNAMICS_CLIENT_SECRET: (MICROSOFT_DYNAMICS_CLIENT_SECRET || '').trim(),
    MICROSOFT_EXCEL_CLIENT_ID: (MICROSOFT_EXCEL_CLIENT_ID || '').trim(),
    MICROSOFT_EXCEL_CLIENT_SECRET: (MICROSOFT_EXCEL_CLIENT_SECRET || '').trim(),
    MICROSOFT_TEAMS_BOT_ID: (MICROSOFT_TEAMS_BOT_ID || '').trim(),
    MICROSOFT_TEAMS_CLIENT_SECRET: (MICROSOFT_TEAMS_CLIENT_SECRET || '').trim(),
    MICROSOFT_TEAMS_CLIENT_ID: (MICROSOFT_TEAMS_CLIENT_ID || '').trim(),
    MIRO_CLIENT_ID: (MIRO_CLIENT_ID || '').trim(),
    MIRO_CLIENT_SECRET: (MIRO_CLIENT_SECRET || '').trim(),
    NETSUITE_CLIENT_ID: (NETSUITE_CLIENT_ID || '').trim(),
    NETSUITE_CLIENT_SECRET: (NETSUITE_CLIENT_SECRET || '').trim(),
    NOTION_CLIENT_ID: (NOTION_CLIENT_ID || '').trim(),
    NOTION_CLIENT_SECRET: (NOTION_CLIENT_SECRET || '').trim(),
    ONEDRIVE_CLIENT_ID: (ONEDRIVE_CLIENT_ID || '').trim(),
    ONEDRIVE_CLIENT_SECRET: (ONEDRIVE_CLIENT_SECRET || '').trim(),
    ONENOTE_CLIENT_ID: (ONENOTE_CLIENT_ID || '').trim(),
    ONTENOTE_CLIENT_SECRET: (ONENOTE_CLIENT_SECRET || '').trim(),
    OUTLOOK_CLIENT_ID: (OUTLOOK_CLIENT_ID || '').trim(),
    OUTLOOK_CLIENT_SECRET: (OUTLOOK_CLIENT_SECRET || '').trim(),
    OUTREACH_CLIENT_ID: (OUTREACH_CLIENT_ID || '').trim(),
    OUTREACH_CLIENT_SECRET: (OUTREACH_CLIENT_SECRET || '').trim(),
    PARDOT_CLIENT_ID: (PARDOT_CLIENT_ID || '').trim(),
    PARDOT_CLIENT_SECRET: (PARDOT_CLIENT_SECRET || '').trim(),
    PIPEDRIVE_CLIENT_ID: (PIPEDRIVE_CLIENT_ID || '').trim(),
    PIPEDRIVE_CLIENT_SECRET: (PIPEDRIVE_CLIENT_SECRET || '').trim(),
    POWER_BI_CLIENT_ID: (POWER_BI_CLIENT_ID || '').trim(),
    POWER_BI_CLIENT_SECRET: (POWER_BI_CLIENT_SECRET || '').trim(),
    QUICKBOOKS_CLIENT_ID: (QUICKBOOKS_CLIENT_ID || '').trim(),
    QUICKBOOKS_CLIENT_ID_SANDBOX: (QUICKBOOKS_CLIENT_ID_SANDBOX || '').trim(),
    QUICKBOOKS_CLIENT_SECRET: (QUICKBOOKS_CLIENT_SECRET || '').trim(),
    QUICKBOOKS_CLIENT_SECRET_SANDBOX: (QUICKBOOKS_CLIENT_SECRET_SANDBOX || '').trim(),
    SAGE_ACCOUNTING_CLIENT_ID: (SAGE_ACCOUNTING_CLIENT_ID || '').trim(),
    SAGE_ACCOUNTING_CLIENT_SECRET: (SAGE_ACCOUNTING_CLIENT_SECRET || '').trim(),
    SAGE_INTACCT_SENDER_ID: (SAGE_INTACCT_SENDER_ID || '').trim(),
    SAGE_INTACCT_SENDER_PASSWORD: (SAGE_INTACCT_SENDER_PASSWORD || '').trim(),
    SALESFORCE_CLIENT_ID: (SALESFORCE_CLIENT_ID || '').trim(),
    SALESFORCE_CLIENT_SECRET: (SALESFORCE_CLIENT_SECRET || '').trim(),
    SALESLOFT_CLIENT_ID: (SALESLOFT_CLIENT_ID || '').trim(),
    SALESLOFT_CLIENT_SECRET: (SALESLOFT_CLIENT_SECRET || '').trim(),
    SHAREPOINT_CLIENT_ID: (SHAREPOINT_CLIENT_ID || '').trim(),
    SHAREPOINT_CLIENT_SECRET: (SHAREPOINT_CLIENT_SECRET || '').trim(),
    SNOWFLAKE_CLIENT_ID: (SNOWFLAKE_CLIENT_ID || '').trim(),
    SNOWFLAKE_CLIENT_SECRET: (SNOWFLAKE_CLIENT_SECRET || '').trim(),
    SLACK_APP_CLIENT_ID: (SLACK_APP_CLIENT_ID || '').trim(),
    SLACK_APP_SECRET_ID: (SLACK_APP_SECRET_ID || '').trim(),
    SHOPIFY_CLIENT_ID: (SHOPIFY_CLIENT_ID || '').trim(),
    SHOPIFY_CLIENT_SECRET: (SHOPIFY_CLIENT_SECRET || '').trim(),
    TIKTOK_ADS_CLIENT_ID: (TIKTOK_ADS_CLIENT_ID || '').trim(),
    TIKTOK_ADS_CLIENT_SECRET: (TIKTOK_ADS_CLIENT_SECRET || '').trim(),
    TODOIST_CLIENT_ID: (TODOIST_CLIENT_ID || '').trim(),
    TODOIST_CLIENT_SECRET: (TODOIST_CLIENT_SECRET || '').trim(),
    TRELLO_APP_NAME: (TRELLO_APP_NAME || '').trim(),
    TWITTER_CONSUMER_API_KEY: (TWITTER_CONSUMER_API_KEY || '').trim(),
    TWITTER_CONSUMER_SECRET_KEY: (TWITTER_CONSUMER_SECRET_KEY || '').trim(),
    VANTA_CLIENT_ID: (VANTA_CLIENT_ID || '').trim(),
    VANTA_CLIENT_SECRET: (VANTA_CLIENT_SECRET || '').trim(),
    XERO_CLIENT_ID: (XERO_CLIENT_ID || '').trim(),
    XERO_CLIENT_SECRET: (XERO_CLIENT_SECRET || '').trim(),
    ZENDESK_CLIENT_ID: (ZENDESK_CLIENT_ID || '').trim(),
    ZENDESK_CLIENT_SECRET: (ZENDESK_CLIENT_SECRET || '').trim(),
    ZENDESK_SELL_CLIENT_ID: (ZENDESK_SELL_CLIENT_ID || '').trim(),
    ZENDESK_SELL_PAGES_CLIENT_SECRET: (ZENDESK_SELL_CLIENT_SECRET || '').trim(),
    ZENDESK_SUB_DOMAIN: (ZENDESK_SUB_DOMAIN || '').trim(),
    ZOHOPEOPLE_CLIENT_ID: (ZOHOPEOPLE_CLIENT_ID || '').trim(),
    ZOHOPEOPLE_CLIENT_SECRET: (ZOHOPEOPLE_CLIENT_SECRET || '').trim(),
    ZOHO_CRM_CLIENT_ID: (ZOHO_CRM_CLIENT_ID || '').trim(),
    ZOHO_CRM_CLIENT_SECRET: (ZOHO_CRM_CLIENT_SECRET || '').trim(),
    ZOOM_CLIENT_ID: (ZOOM_CLIENT_ID || '').trim(),
    ZOOM_CLIENT_SECRET: (ZOOM_CLIENT_SECRET || '').trim(),
    ZOOM_WEBHOOK_CLIENT_SECRET: (ZOOM_WEBHOOK_CLIENT_SECRET || '').trim(),
    //-------------------------------------------------------------------------------------------------------
    VERIFY_EMAIL_ENABLED: Boolean(VERIFY_EMAIL_ENABLED === 'true'),
    BASIC_AUTH_USER: (BASIC_AUTH_USER || '').trim(),
    BASIC_AUTH_PASSWORD: (BASIC_AUTH_PASSWORD || '').trim(),
    TASK_HISTORY_DISABLED: (TASK_HISTORY_DISABLED || '').trim(),
    ADMIN_BASIC_AUTH_USERNAME: (
      BASIC_AUTH_USER ||
      ADMIN_BASIC_AUTH_USERNAME ||
      LICENSE ||
      'admin'
    ).trim(),
    ADMIN_BASIC_AUTH_PASSWORD: (
      BASIC_AUTH_PASSWORD ||
      ADMIN_BASIC_AUTH_PASSWORD ||
      LICENSE ||
      'admin'
    ).trim(),
    CDN_PUBLIC_URL: (CDN_PUBLIC_URL || '').trim(),

    ZEUS_ACCESS_TOKEN,
    //sso related env
    SSO_ENABLED,
    SSO_WORKOS_API_KEY,
    SSO_WORKOS_CLIENT_ID,
    SSO_WORKOS_ORGANIZATION_ID,
    //oauth encryption env
    OAUTH_STATE_ENCRYPTION_KEY,
    QA_OAUTH_STATE_ENCRYPTION_KEY,
  },
};

module.exports = nextConfig;
module.exports.publicRuntimeConfig = nextConfig.publicRuntimeConfig;
