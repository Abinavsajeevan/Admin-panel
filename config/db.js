const mongoose = require('mongoose');

// mongo connection url(uniform resource identifier)
const DBI = process.env.DBI ;
// connection options  
const options = {
    useNewUrlParser: true,
    useUnifiedTopology: true
};

async function connectDb() {
    // connection it is a function
    await mongoose.connect(DBI, options)
    .then(() => {
        console.log('connected to mongodb');
    })
    .catch((error) => {
        console.error('Error connecting to mongodb');
    })
    // handling connection

    const db = mongoose.connection;//it is an object 
    db.on('error', (error) => {
        console.error(`MongoDB connection error: ${error}`)
    })

    db.on('open', () => {
        console.log('Connected to MongoDB s')
    })

    db.on('disconnected', () => {
        console.log('Disconnected from MongoDB');
    })

    process.on('SIGINT', () => {
        mongoose.connection.close(() => {
             console.log('Mongoose connection is disconnected due to application termination');
             process.exit(0);
        })
    })
}

module.exports = connectDb;