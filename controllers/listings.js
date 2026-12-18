const listing=require("../modles/listing.js")
const mbxgeocoding = require('@mapbox/mapbox-sdk/services/geocoding'); // FOR MAPING helps to convert(place to coordinates)
const mapToken=process.env.MAP_TOKEN;//FOR MAPING helps to convert(place to coordinates)
const geocodingClient = mbxgeocoding({ accessToken:mapToken});//FOR MAPING helps to convert(place to coordinates)


// 1. Listing route
module.exports.index=async(req,res)=>{
 const lists=await listing.find();
 res.render("listing.ejs",{lists})
}

//2. New route
module.exports.newroute=(req,res)=>{ // Autharaisation Middleware
res.render("new.ejs")
}
// app.post("/listing",async(req,res,next)=>{
// let listings=req.body.listings
// const newListing=new listing(listings)
// await newListing.save();
// res.redirect("/listing")
// })

module.exports.newroutePOST=async(req,res,next)=>{
let MAPresult=await geocodingClient.forwardGeocode({
  query: req.body.listings.location,
  limit: 1,
})
  .send();
//   console.log(MAPresult.body.features[0].geometry);
// let {id}=req.params;
// const {title:newtitle,description:newdiscrip,price:newprice,location:place,country:country}=req.body;
//  const newlistings= new listing({title:newtitle,description:newdiscrip,price:newprice,location:place,country:country})
// await newlistings.save();
 //OR
const newListing=new listing(req.body.listings)
newListing.owner=req.user._id // NEW, FOR session : by default session stores all the datas init "req.user"
newListing.geomatry=MAPresult.body.features[0].geometry
let savedListings=await newListing.save(); 
console.log(savedListings)
// let result = listingschema.validate(req.body);
// console.log(result)
// if (result.error){
//     throw new expressError(404,result.error)
// }

req.flash("newmsg","A new page added successfully!")
res.redirect("/listing")
}

//3. Edit route
module.exports.routeEDIT=async(req,res)=>{
let {id}=req.params;
let olddatas=await listing.findById(id);
if(!olddatas){
// req.flash("errmsg","The page you are sharching for is deleted ! sorry..")
res.redirect("/listing")}
res.render("edit.ejs",{olddatas})
}

// UPDATE route
module.exports.routeUPDATE=async(req,res)=>{
    let {id}=req.params;
//     const {title:newti,description:newdes,location:newlo,country:newcoun,price:newprice}=req.body;
// await listing.findByIdAndUpdate(id,{title:newti,description:newdes,location:newlo,country:newcoun,price:newprice});
const owner=await listing.findById(id)
if(!owner.owner._id.equals(req.user._id)){ // .equals() => it is the currect method becouse it compairs the exeat objectid value stored in memory 
// if(!owner.owner._id===req.user._id){ // === => it also works but it is wrong way becouse it don't compairs the exeat objectid value stored in memory,it perform a strict equality comparisom externaly.
req.flash("delmsg","You are not owner so do't have any permition to do this!");
return  res.redirect("/listing");
}
await listing.findByIdAndUpdate(id,{...req.body.listings})
req.flash("newmsg","Listing is updated !")
 res.redirect("/listing")

}

//4. Indivisual ID route
module.exports.routeINDIVISUAL=async(req,res)=>{
let {id}=req.params;
 let List=await listing.findById(id).populate({path:"review",populate:{path:"author"}}).populate("owner")
//  console.log(List.review)
//  if(!List){
//     req.flash("errmsg","The page you are found for is deleted ! sorry..")
//     res.redirect("/listing")
//  }
 res.render("showid.ejs",{List})
console.log(List)
}

//5. Delete ID route
module.exports.routeDELETE=async(req,res)=>{
    let {id}=req.params;
    await listing.findByIdAndDelete(id);
    req.flash("delmsg","A route is deleted successfully !")
    res.redirect("/listing")
}



//   let mapToken="<%=process.env.MAP_TOKEN%>"
//   console.log(mapToken)
//   mapboxgl.accessToken=mapToken;
//     const map = new mapboxgl.Map({
//         container: 'map', // container ID
//         center: [88.17334,25.45246], // starting position [lng, lat]. Note that lat must be set between -90 and 90
//         zoom: 9 // starting zoom
//     });

//     const marker1 = new mapboxgl.Marker({ color: 'red' })
//         .setLngLat([88.17334,25.45246])
//         .addTo(map);


