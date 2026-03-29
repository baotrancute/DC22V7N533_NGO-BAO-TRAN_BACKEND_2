const passport = require("passport");
const GoogleStrategy = require("passport-google-oauth20").Strategy;
const UserService = require("../services/user.service");
const MongoDB = require("../utils/mongodb.util");

passport.use(
    new GoogleStrategy(
        {
            clientID: "192660944261-euifbuv0al0l792quhidctn4622d964r.apps.googleusercontent.com",
            clientSecret: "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",
            callbackURL: "http://localhost:3000/api/users/auth/google/callback",
        },
        async (accessToken, refreshToken, profile, done) => {
            const userService = new UserService(MongoDB.client);

            const email = profile.emails[0].value;

            let user = await userService.findByEmail(email);

            if (!user) {
                await userService.create({
                    username: profile.displayName,
                    email: email,
                    password: "google-login"
                });

                user = await userService.findByEmail(email);
            }

            return done(null, user);
        }
    )
);

passport.serializeUser((user, done) => {
    done(null, user._id);
});

passport.deserializeUser((id, done) => {
    done(null, { id });
});