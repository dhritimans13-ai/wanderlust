const listing=require("../modles/listing.js")
const reviewdata=require("../modles/review.js")
const passportuser=require("../modles/passport.js")
const passport=require("passport");


//1. Sign up
module.exports.signupRender=async(req,res)=>{
res.render("signup.ejs")
}


module.exports.signup=async(req,res)=>{
    try{
let { username,email,password}=req.body;
const newuser=new passportuser({email,username});
const newUSER=await passportuser.register(newuser, password);
console.log(newUSER);
req.login(newUSER,(err)=>{ // NEW power of session
if(err){
    return next(err);
}else{
req.flash("newmsg","Congratulations!registration is sucessfull done, Welcome to wanderlust!")
res.redirect("/listing")
}
})
}catch(e){
req.flash("errmsg",e.message);
res.redirect("/signup");
    }
}


//2. Log in
 module.exports.loginRender=async(req,res)=>{
res.render("login.ejs")
}

module.exports.login=async(req,res)=>{
    req.flash("newmsg"," Welcome back to wanderlust! you are Logged in !")
res.redirect("/listing")
}