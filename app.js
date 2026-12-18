//ALL THE PARTS OF SURVER SETTINGS
require("dotenv").config();
const express=require("express"); // import express fermwork
const router=express.Router();//Creates a separate router to organize routes.
const app=express();//Creates your main Express application.
const mongoose=require("mongoose"); //Imports Mongoose to interact with MongoDB.
const listing=require("./modles/listing.js");//Importing my project files
const methodOverride=require("method-override")//additional packages #(Take PUT,PATCH,DELETE request INDIRECTLY)
const ejsMate=require("ejs-mate")//additional packages(will see)
const path=require("path")//additional packages(will see)
const wrapAsync=require("./extra/wrapAsync.js")//Importing my projec#(ERROR HANDLING)
const expressError=require("./extra/expressError.js")//Importing my project files #(ERROR HANDLING)
const reviewdata=require("./modles/review.js")//Importing my project files
const {listingschema,reviewSchema}=require("./schema.js");//Importing my project files #(JOI)
const cookieParser = require("cookie-parser");//additional packages #(Reads cookies from incoming requests)
const session =require('express-session') //additional packages
const {MongoStore} = require('connect-mongo');// connect the session with mongo(connecting with cloud)
const flash=require('connect-flash'); //additional packages #(Displays temporary & ONETIME messages)
const passportuser=require("./modles/passport.js")
// const { use } = require("react");
const passport=require("passport"); //additional packages
const localpassport=require("passport-local")//additional packages
const controllers=require("./controllers/listings.js")
const controllersReview=require("./controllers/reviews.js")
const userpermission=require("./controllers/users.js")
const port=8080;

//PREVIOUS DB CONNECTION

//const MONGO_URL='mongodb://127.0.0.1:27017/wanderlust';
//async function main() {
// //   await mongoose.connect(MONGO_URL);
//   ATLAS_DB_URL
// }

//CURRENT DB(cloud) CONNECTION 
const dburl=process.env.ATLAS_DB_URL;

async function main() {
  await mongoose.connect(dburl);
  console.log("dburl is connected successfully!")
}

main()
.then((res)=>{
    console.log("connected to DB")
})
.catch((err) => {console.log(err)
});


//CONNECT/TRANSFER THE EXPRESS-SESSION STORAGE WITH CLOUD DB FROM LOCAL BROWSER DB 
const store=MongoStore.create({
    mongoUrl:dburl,
    crypto:{
   secret:process.env.SECREATE
    },
    touchAfter:24*3600,
 
})

store.on("error",(err)=>{
    console.log("oops! SOME ERROR IN MONGO_STORE !",err)
})

//FOR express-session
const sessionoption={
    store, // for passing the imformatin of upper walah store
    secret:process.env.SECREATE, 
    resave:false, // For prevention of resave alart
    saveUninitialized:true ,// For prevention of saveUninitialized alart
    cookie:{
        expires:Date.now()+7*24*60*60*1000,
        maxAge:7*24*60*60*1000,
        httpOnly:true,
    },

}

app.use(session(sessionoption)) // FOR express-session
app.use(flash()); // NEW for flash

app.use(passport.initialize());//NEW for passport
app.use(passport.session());//NEW for passport

passport.use(new localpassport(passportuser.authenticate()));//NEW for authantication and passport
passport.serializeUser(passportuser.serializeUser());//NEW for authantication and passport
passport.deserializeUser(passportuser.deserializeUser());//NEW for authantication and passport

app.use("/listing/session",(req,res)=>{
    if(req.session.count){
        req.session.count++
    }else{
        req.session.count=1;
    }
    res.send(`express-session is ON ${req.session.count} times` )
})

app.use((req,res,next)=>{
     res.locals.message=req.flash("success")
     res.locals.error=req.flash("error")
     res.locals.newmsg=req.flash("newmsg")
     res.locals.delmsg=req.flash("delmsg")
     res.locals.errmsg=req.flash("errmsg")

     res.locals.newuserinfo=req.user;//FOR session : bydefult session stores all the datas init "req.user"
     next()
})


app.get("/listing/register",(req,res)=>{
    let{name='Graninja'}=req.query;
    req.session.name=name;
    // res.send(name)
    // console.log( req.session.name)
    if(req.session.name==="Graninja"){
    req.flash("error","registration unsucessfull! places register ")
    }else{
    req.flash("success","registration is done sucessfully!")
    }
    res.redirect("/listing/user")
        
})

app.get("/listing/user",(req,res)=>{
    // res.send(`hay! ${req.session.name}`)
    // res.locals.message=req.flash("success")// IN MIDDLEWARES
    // res.locals.error=req.flash("error") // IN MIDDLEWARES
    res.render("flash.ejs",{name:req.session.name})
})


app.use(cookieParser("abcd")); // FOR cookies
app.get("/listing/getcookies",(req,res)=>{
res.cookie("graninja","hay",{signed:true})
res.cookie("Apple","Verysweet",{signed:true})
res.send("hay welcome  to the world of graninja")
})

app.get("/listing/verify",(req,res)=>{
    console.log(req.signedCookies);
    res.send("verifyed")
})






// ALL PARTS OF SURVER SETTINGS 
app.set("view engine","ejs");    
app.set("views", path.join(__dirname,"views"));
app.use(express.urlencoded({extended:true}))
app.use(methodOverride("_method"))
app.engine('ejs', ejsMate);//NEW
app.use(express.static(path.join(__dirname, "/public")));

//Authantication step // Signin
// app.get("/signin", async(req,res)=>{
//     let fackuser=new passportuser({
//         email:"graninja123@gmail.com",
//         username:"Graninja"
//     })
//    const newuser=await passportuser.register(fackuser,"xyxy123") // NEW power : register
//    res.send(newuser)
// })

// Signup
app.get("/signup",(userpermission.signupRender ) )
app.post("/signup",(userpermission.signup ))

// router
// .route("/signup")
// .get((userpermission.signupRender ) )
// .post((userpermission.signup ))


//Login page
app.get("/login",(userpermission.loginRender))
app.post("/login",passport.authenticate( //NEW for authantication of previous username or password which i entered
        'local',
         { failureRedirect: '/login' , //if user authantication is failed so it will turnback into login route 
         failureFlash:true}),userpermission.login)//if user authantication is failed ,a message will come

//Schema validation function using Joi
const validationError=(req,res,next)=>{
let {error}=listingschema.validate(req.body)
if(error){
    throw new expressError(400,error);
}else{
    next()
}
}
//Schema validation function using Joi
const reviewError=(req,res,next)=>{
    let {error}=reviewSchema.validate(req.body)
    if(error){
        throw new expressError(400,error);
    }else{
        next()
    }
}
// MIddleware for Autharaisation-1(is logedin or not ?)
const Autharaisation=(req,res,next)=>{
    // console.log(req.user);
if(!req.isAuthenticated()){ // NEW POWER of passport to detect is it autharaised or not 
        req.flash("error","For new listing you must be logged in !")
       return res.redirect("/login")
    }
    next();
}

// MIddleware for Autharaisation-2
const Autharaisation2=async(req,res,next)=>{
    const{id}=req.params;
    const owner=await listing.findById(id)
    if(!owner.owner._id.equals(req.user._id)){
req.flash("delmsg","You are not the owner,so do't have permission!")
return res.redirect(`/listing/${id}`)
}
next();
}

//MIddleware for Review author Autharaisation-3
const isitRevireAuthar=async(req,res,next)=>{
    const{id,reviewid}=req.params;
    const writer=await reviewdata.findById(reviewid)
    if(!writer.author._id.equals(req.user._id)){
req.flash("delmsg","You are not the owner of this review,so do't have permission to Delete!")
return res.redirect(`/listing/${id}`)
}
next();
}

// Listing route
app.get("/listing",async(req,res)=>{
 const lists=await listing.find();
 res.render("listing.ejs",{lists})
})

app.get("/listing",controllers.index)

// app.get("/listing/greet",(req,res)=>{
//     let {Name="Graninja"}=req.cookies;
//     res.send(`Hellow! ${Name}`);
// })

// New route
 app.get("/listing/new",Autharaisation,(controllers.newroute))
 app.post("/listing",validationError,wrapAsync( controllers.newroutePOST))

// Edit route
app.get("/listing/:id/edit",validationError,Autharaisation2,Autharaisation,wrapAsync(controllers.routeEDIT))

//update route
app.put("/listing/:id",Autharaisation,Autharaisation2,wrapAsync(controllers.routeUPDATE))

// Indivisual Id route
app.get("/listing/:id",wrapAsync(controllers.routeINDIVISUAL))

// Delete route
app.delete("/listing/:id",Autharaisation,Autharaisation2,wrapAsync(controllers.routeDELETE))

app.post("/listing/:id/reviews",Autharaisation,reviewError,wrapAsync(controllersReview.review))

//reviews delete route
app.delete("/listing/:id/reviews/:reviewid",Autharaisation,isitRevireAuthar,wrapAsync(controllersReview.reviewDLT))

// app.get("/lists",async(req,res)=>{
//     const samplelist=new List({
//         title:"DM vila",
//     discription:"it is located at sea beach",
//     location:"Digha,WB",
//     country:"India"
//     })
//    await samplelist.save();
//    console.log("sample has been seaved")
//    res.send("done")

// List.deleteMany({title: "DM vila"}).then((res)=>{console.log(res)}).catch((err)=>{
//     console.log(err)
// })
// List.deleteMany({title: "DM vila"})
// })

// Home route
app.get(("/"),(req,res)=>{
    console.dir(req.cookies);
    // console.log("1st page");
    // res.send("welcome to wanderlust !")
    res.render("home.ejs")
})

// app.all("*splat",(req,res,next)=>{ //*splat = all //ERROR HELDEL
//     next(new expressError(503,"this page is not found2!")
//     )
// })

app.use((err,req,res,next)=>{
    let {statuscode=555,message="this page is not found!"}=err
    console.log("status:",statuscode)
    console.log("message:",message)
    res.status(statuscode).render("error.ejs",{err})
    // res.status(statuscode).send(message)
})

// app.use((err, req, res, next) => {
//     res.send(`
//         <script>
//             alert("Something went wrong!"); // For popup ERROR
//             window.history.back();
//         </script>
//     `);
// });

app.post("/logout",(req,res,next)=>{
req.logout((err)=>{
    if(err){
        return next(err)
    }
    req.flash("newmsg","You are loged out now!")
    res.redirect("/listing")
})
})

app.listen(port,()=>{
    console.log("surver is runing on 8080")
})
// <%if(newuserinfo && newuserinfo._id.equals(List.owner._id)){%>
// <%}%>
