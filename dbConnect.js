const low = require("lowdb");
const FileSync = require("lowdb/adapters/FileSync");
const adapter = new FileSync("DB.json");
const bcrypt = require("bcryptjs");
const db = low(adapter);
db.defaults({users:[]}).write();
module.exports = {
    updateScores: function(username, xScore, oScore){
        this.getUserRef(username).get("scores").set("xScore", parseInt(xScore)).write();
        this.getUserRef(username).get("scores").set("oScore", parseInt(oScore)).write();
        return {success: true, message: ""};
    },
    getScores: function(username) {
        let xScore = this.getUserRef(username).get("scores").get("xScore").value();
        let oScore = this.getUserRef(username).get("scores").get("oScore").value();
        return {xScore:xScore, oScore:oScore};
    },
    sendItems: function(username) {
        let completedItems = this.getUserRef(username).get("todo").get("completedItems").value();
        let todoItems = this.getUserRef(username).get("todo").get("todoItems").value();
        return {todoItems:JSON.stringify(todoItems), completedItems:JSON.stringify(completedItems)};
    },
    updateItems: function(username, todoItems, completedItems) {
        this.getUserRef(username).get("todo").set("todoItems", todoItems).write();
        this.getUserRef(username).get("todo").set("completedItems", completedItems).write();
        return{success:true, message:""};
    },
    saveScore: function(username, score) {
        if(!this.getUserRef(username).get("snake").get("scores").value()) {
            this.getUserRef(username).get("snake").set("scores", []).write();
        }
        this.getUserRef(username).get("snake").get("scores").push(score).write();
        return{success:true, message:""};
    },
    setSettings: function(username, settings) {
        if(!this.getUserRef(username).get("snake").value()){
            this.getUserRef(username).set("snake", {settings:{}}).write();
        }
        this.getUserRef(username).get("snake").set("settings", settings).write();
        return{success:true, message:""};
    },
    getSettings: function(username){
        return this.getUserRef(username).get("snake").get("settings").value()||{};
    },
    setSeparate: function(username, value){
        if(([true, false]).includes(value)){
            this.getUserRef(username).get("todo").set("separated", value).write();
            return{success:true, message:""};
        }
        return{success:false, message:"Invalid value"};
    },
    getSeparate: function(username){
        let separated = this.getUserRef(username).get("todo").get("separated").value();
        return{separated:separated}
    },
    getScores: function(username) {
        let scores = this.getUserRef(username).get("snake").get("scores").value();
        return scores;
    },
    addNewUser: function(username, password, confirm){
        if(this.userExists(username)) {
            return {success:false, message: "This username has already been taken."}
        }
        if(password !== confirm) {
            return {success: false, message: "Passwords don't match"}
        }
        let result = validatePassword(password);
        if(result) {
            return {success:false, message:result};
        }
        let users = db.get("users");
        let salt = bcrypt.genSaltSync(10);
        let hash = bcrypt.hashSync(password, salt);
        let newUser = {
            username:username.toLowerCase(),
            password:hash,
            todo:{
                todoItems:[],
                completedItems:[],
                separated:true
            },
            scores:{
                xScore:0,
                oScore:0
            },
            snake:{
                settings:{
                    width:420,
                    height:420,
                    apples:1,
                    speed:5
                },
                scores:[]
            }
        };
        users.push(newUser).write();
        return {success:true};
    },
    getUser: function(username) {
        return this.getUserRef(username).value();
    },
    getUserRef: function(username) {
        return db.get("users").find({username:username.toLowerCase()});
    },
    userExists: function(username) {
        return !!this.getUser(username);
    }, 
}

function validatePassword(password) {
    const lowerCaseRegex = new RegExp("^(?=.*[a-z])");
    const upperCaseRegex = new RegExp("^(?=.*[A-Z])");
    const numberRegex = new RegExp("^(?=.*[0-9])");
    const minPassword = 8;
    const maxPassword = 64;
    let message;
    if(password.length < minPassword) {
        message = "Your password need to have at least 8 characters."
    }
    else if(password.length > maxPassword) {
        message = "Your password has too many characters.";
    }
    else if(!lowerCaseRegex.test(password)) {
        message = "Your password needs a lowercase letter.";
    }
    else if(!upperCaseRegex.test(password)) {
        message = "Your password needs an uppercase letter.";
    }
    else if(!numberRegex.test(password)) {
        message = "Your password needs a number.";
    }
    return message;
}