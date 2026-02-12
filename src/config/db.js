const mongoose = require("mongoose");

function connectDB() {
  mongoose
    .connect(process.env.MONGO_URI)
    .then(() => {
      console.log("Server is connected to MongoDB");
    })
    .catch((err) => {
      console.log("Failed to connect to MongoDB");
      process.exit(1);
    });
}

module.exports = connectDB;
