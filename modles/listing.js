const { string } = require("joi");
const mongoose=require("mongoose");
const Schema=mongoose.Schema; // or const { Schema } = mongoose;
const reviewfile=require("./review.js")
const passport=require("./passport.js")

const listing=new Schema({
    title:{type:String},
     description:{type:String},
    image:{type:String,
        default:"https://i.pinimg.com/736x/0b/c5/e0/0bc5e0f5bd5dfc4606c91ccb1bb1ab2a.jpg",
        set:(v)=> v===""? "https://i.pinimg.com/736x/0b/c5/e0/0bc5e0f5bd5dfc4606c91ccb1bb1ab2a.jpg":v,

    },
    price:{type:Number},
    location:{type:String},
    country:{type:String},
    
    review:[
    {type:Schema.Types.ObjectId,
        ref:"Review"

    }
    ],
    owner:{
        type:Schema.Types.ObjectId,
        ref:"User"
    },
    geomatry:{
    type: {
      type: String, // Don't do `{ location: { type: String } }`
      enum: ['Point'], // 'location.type' must be 'Point'
      required: true
    },
    coordinates: {
      type: [Number],
      required: true
    }
  }
})

listing.post("findOneAndDelete",async(data)=>{
if(data)
    {await reviewfile.deleteMany({_id:{$in: listing.review}})}
})

const Listing= mongoose.model("Listing",listing)
module.exports=Listing;
// or 
//module.exports=mongoose.model("Listing",listing)