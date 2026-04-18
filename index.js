require('dotenv').config();
const { startBot } = require('./src/bot');
const { startWeb } = require('./src/web');
const logger = require('./src/utils/logger');

(async () => {
  try {
    await startBot();
    await startWeb();
  } catch (error) {
    logger.error('Fatal: failed to start application', error);
    process.exit(1);
  }
})();
