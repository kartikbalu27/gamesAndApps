const dbConnect = require("./dbConnect.js");
const http = require("http");
const httpPort = 8080;
const express = require("express");
const app = express();
const bodyParser = require("body-parser");
const cookieParser = require("cookie-parser");
const passport = require("passport");
const flash = require("connect-flash");
const session = require("express-session");
const morgan = require("morgan");

app.use("/public/", express.static("./public"));
require("./passport.js")(passport);
app.use(cookieParser());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({extended:true}));
app.set("view engine", "ejs");
app.use(session({secret:"secret", cookie:{maxAge:24*60*60*1000}, saveUninitialized:true, resave:true}))//24hrs
app.use(passport.initialize());
app.use(passport.session());
app.use(flash());
app.use(morgan("dev"));
require("./routes.js")(app, passport);

const httpServer = http.createServer(app);
httpServer.listen(httpPort, () => {console.log("http server running on port " + httpPort)});