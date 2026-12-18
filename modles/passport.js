const { required } = require("joi");
const mongoose=require("mongoose");
const Schema=mongoose.Schema;
const passportLocalMongoose = require('passport-local-mongoose').default;// NEW for create passport & to access mongooDB database

const newUser=new Schema({
    email:{
        type:String,
        required:true,

    }
})

newUser.plugin(passportLocalMongoose);//For adding lot of methods by default
const User=mongoose.model('User', newUser);
module.exports = User;