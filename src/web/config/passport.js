const passport = require('passport');
const { Strategy } = require('passport-discord');

passport.serializeUser((user, done) => done(null, user));
passport.deserializeUser((obj, done) => done(null, obj));

passport.use(
  new Strategy(
    {
      clientID:    process.env.CLIENT_ID,
      clientSecret: process.env.CLIENT_SECRET,
      callbackURL:  process.env.CALLBACK_URL,
      scope:        ['identify', 'guilds'],
    },
    (accessToken, refreshToken, profile, done) => {
      profile.accessToken = accessToken;
      return done(null, profile);
    }
  )
);

module.exports = passport;
