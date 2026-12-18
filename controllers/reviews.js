const listing=require("../modles/listing.js")
const reviewdata=require("../modles/review.js")

//1.reviews post route
module.exports.review=async(req,res)=>{
    let {id}=req.params;//BRING ID (1st step)
    const reviewlist=await listing.findById(id)//IDENTIFY THE EXEAT HOTEL (2nd step)
    let {rating:r,comment:c}=req.body;//BRING DATAS (a part of 1st step)
    //or 
    // const reviewlist=await listing.findById(req.params.id) ; it is shortcut
    // const newReview=new reviewdata(req.body.alllisting)
    // reviewlist.review.push(newReview);

    const newReview=new reviewdata({ratings:r,comment:c})
    newReview.author=req.user._id;
    req.session.newreview=newReview; 
    console.log(newReview)
    reviewlist.review.push(newReview);
    await newReview.save();
    await reviewlist.save();
console.log("new review saved");
res.redirect(`/listing/${id}`)
// res.render("listing.ejs",{reviewlist})
}


//2.review delete route
module.exports.reviewDLT=async(req,res)=>{
let {id,reviewid}=req.params;
// if(req.user._id.equals(req.session.newreview.author)){
await listing.findByIdAndUpdate(id,{$pull:{review:reviewid}})
await reviewdata.findByIdAndDelete(reviewid);
// }else{
res.redirect(`/listing/${id}`)
}
// }