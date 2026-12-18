import { defineCliConfig } from 'sanity/cli';

// The Dao project on Sanity, and the address the Studio is hosted at (`npm run deploy`).
export default defineCliConfig({
  api: { projectId: 'ni545mbc', dataset: 'production' },
  studioHost: 'dao-kpg',
  deployment: { autoUpdates: true, appId: 'u8aowzahvmn053e02z99x1ae' },
});
