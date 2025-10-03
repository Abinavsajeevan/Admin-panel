require('dotenv').config();
const express = require('express'); 
const connectDb = require('./config/db');
const {registerUser} = require('./controllers/authController');
const staticRoute = require('./routes/staticRoutes');
const authRoute = require('./routes/authRoutes');
const cookieParser = require("cookie-parser");


PORT = process.env.PORT;

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
// database connection
connectDb();
console.log('1sss'); 
app.set('view engine', 'ejs');
app.set('views', 'views');
// put this before routes
// app.use((req, res, next) => {
//   res.set("Cache-Control", "no-store, no-cache, must-revalidate, private");
//   next();
// });


app.use(express.static('public'));
app.use('/', staticRoute);
app.use('/', authRoute);



// Global Error Handler
app.use((err, req, res, next) => {
  console.error(err.stack); // log the error

  // If headers already sent, delegate to default Express handler
  if (res.headersSent) {
    return next(err);
  }
  // Default error
  res.status(err.status || 500).send( "Something went wrong!",
  ); 
 }); 



app.listen(PORT, () => {
    console.log(`server running succesfully at port ${PORT}`)
})   

 