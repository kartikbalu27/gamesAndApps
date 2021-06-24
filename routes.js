let dbCon = require("./dbConnect.js");
let passport = require("./passport.js");
module.exports = function(app, passport){
    app.get("/snake",[isLoggedIn], (req, res) => {
        let settings = dbCon.getSettings(req.user.username);
        let width = settings.width || 420;
        let height = settings.height || 420;
        let apples = settings.apples || 1;
        let speed = settings.speed || 5;
        let scores = dbCon.getScores(req.user.username) || [];
        res.render("snakeGame.ejs", {current:"Snake", width: width, height: height, apples:apples, speed:speed, scores:JSON.stringify(scores)});
    });
    app.get("/logout",[isLoggedIn], (req, res) => {
        req.logout();
        res.redirect("/");
    });
    app.get("/advancedcalculator", [isLoggedIn], (req, res) =>{
        res.render("advancedCalc.ejs", {current:"AdvancedCalculator"});
    })
    app.get("/calculator", [isLoggedIn], (req, res) =>{
        res.render("calculator.ejs", {current:"Calculator"});
    })
    app.get("/signup", (req, res) => {
        res.render("signUp.ejs", {message:req.flash("signupMessage")});
    });
    app.get("/", (req, res) =>{
        if(req.isAuthenticated()) {
            res.render("index.ejs", {current:"Home"});
        }
        else{
            res.render("logIn.ejs", {message:req.flash("loginMessage")}); 
        }
    });
    app.get("/ticTacToe", [isLoggedIn], (req, res) => {
        res.render("ticTacWelcome.ejs", {current:"TicTacToe"});
    });
    app.get("/timer", [isLoggedIn], (req, res) =>{
        res.render("timer.ejs", {current:"Timer"});
    });
    app.get("/stopwatch", [isLoggedIn], (req, res) =>{
        res.render("stopwatch.ejs", {current:"Stopwatch"});
    });
    app.get("/game", [isLoggedIn], (req, res) => {
        let {xScore:x, oScore:o} = dbCon.getScores(req.user.username);
        res.render("ticTac.ejs", {
            xScore:x, oScore:o
        });
    });
    app.get("/todo", [isLoggedIn], (req, res) => {
        let {todoItems:todo, completedItems:completed} = dbCon.sendItems(req.user.username);
        res.render("todo.ejs", {
            todoItems:todo, completedItems:completed, separated:dbCon.getSeparate(req.user.username).separated, current:"Todo"
        });
    });
    app.get("/*", (req, res) => {
        res.redirect("/")
    });
    app.post("/updateScores", [isLoggedIn], (req, res) => {
        let {xScore:x, oScore:o} = JSON.parse(req.body.data);
        dbCon.updateScores(req.user.username, x, o);
    });
    app.post("/updateItems", [isLoggedIn], (req, res) => {
        let {todoItems:todo, completedItems:completed} = req.body;
        dbCon.updateItems(req.user.username, JSON.parse(todo), JSON.parse(completed));
    });
    app.post("/updateValue", [isLoggedIn], (req, res) => {
        let separated = JSON.parse(req.body.value);
        dbCon.setSeparate(req.user.username, separated);
    });
    app.post("/updateSnakeSettings", (req, res) => {
        let settings = JSON.parse(req.body.settings);
        dbCon.setSettings(req.user.username, settings);
    });
    app.post("/saveScore", (req, res) => {
        let scores = JSON.parse(req.body.value);
        dbCon.saveScore(req.user.username, scores);
    });
    app.post("/login", passport.authenticate("local-login", {successRedirect:"/", failureRedirect:"/", failureFlash:true}));
    app.post("/signup", (req, res) => {
        let username = req.body.username;
        let password = req.body.password;
        let confirm = req.body.confirm;
        let result = dbCon.addNewUser(username, password, confirm);
        if(result.success) {
            passport.authenticate("local-login", {successRedirect:"/", failureRedirect:"/signup", failureFlash:true})(req, res);
        }
        else {
            req.flash("signupMessage", result.message);
            res.redirect("/signup");
        }
    });
    function isLoggedIn(req, res, next) {
        if(req.isAuthenticated()) {
            return next();
        }
        res.redirect("/");
    }
}

