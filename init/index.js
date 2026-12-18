
const mongoose=require("mongoose");
const datas=require("./data.js");//datas={data: sampleListings}={data:[{title:" ",description:" ",price:" "}]}
const listing=require("../modles/listing.js")

main()
.then((res)=>{
    console.log("connected to DB")
})
.catch((err) => {console.log(err)

});

async function main() {
  await mongoose.connect('mongodb://127.0.0.1:27017/wanderlust');
}


const initdata=async()=>{
  // await listing.deleteMany({})
  datas.data=datas.data.map((obj)=>({...obj,owner:"6afbfa09e84957592ff64fc4" //NEW power of authraisation
  }))
  await listing.insertMany(datas.data)
  console.log("data was initialised")
}

// initdata();

// await listing.insertMany(datas.data)

