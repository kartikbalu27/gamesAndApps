const LocalStrategy = require("passport-local").Strategy;
const dbConnect = require("./dbConnect.js");
const bcrypt = require("bcryptjs");
//import dbConnect
module.exports = function(passport) {
    passport.serializeUser(function(user, done) {
        return done(null, user.username);
    });
    passport.deserializeUser(function(username, done) {
        return done(null, dbConnect.getUser(username));
    });
    passport.use("local-login", new LocalStrategy({usernameField:"username", passwordField:"password", passReqToCallback:true},
    function(req, username, password, done){
        if(dbConnect.userExists(username)) {
            let user = dbConnect.getUser(username);
            if(bcrypt.compareSync(password, user.password)) {
                return done(null, user);
            }
        }
        return done(null, false, req.flash("loginMessage", "Invalid credentials"));
    }));
}
