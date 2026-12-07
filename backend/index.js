const express = require("express")
const app =express()
const dns = require("dns")
const cors = require("cors")
require("dotenv").config()
app.use(
  cors({
    origin: true,
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);
dns.setServers(["1.1.1.1","8.8.8.8"])
app.use(express.json())
app.get("/",(req,res) =>{
    res.send("hello")
})

const PORT = process.env.PORT
app.listen(PORT,()=>{
    console.log("Server Started");
})