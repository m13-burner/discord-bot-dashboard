const c = {
  reset:   '\x1b[0m',
  cyan:    '\x1b[36m',
  green:   '\x1b[32m',
  yellow:  '\x1b[33m',
  red:     '\x1b[31m',
  magenta: '\x1b[35m',
  bold:    '\x1b[1m',
};

function ts() {
  return new Date().toISOString().replace('T', ' ').slice(0, 19);
}

function fmt(level, color, msg) {
  return `${c.cyan}[${ts()}]${c.reset} ${c.bold}${color}${level}${c.reset} ${msg}`;
}

const logger = {
  info:  (msg)       => console.log(fmt('INFO ', c.green, msg)),
  warn:  (msg)       => console.warn(fmt('WARN ', c.yellow, msg)),
  error: (msg, err)  => { console.error(fmt('ERROR', c.red, msg)); if (err) console.error(err); },
  debug: (msg)       => { if (process.env.DEBUG === 'true') console.log(fmt('DEBUG', c.magenta, msg)); },
};

module.exports = logger;
