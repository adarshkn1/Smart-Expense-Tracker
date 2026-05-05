const mongoose = require('mongoose')

const connectDB = async () =>{
    try{
        await mongoose.connect("DatabaseURI");
        console.log("✅ MongoDB Connected")
    }
    catch(err){
        console.log("Unable to connect to DataBases")
    }
}

module.exports = connectDB;