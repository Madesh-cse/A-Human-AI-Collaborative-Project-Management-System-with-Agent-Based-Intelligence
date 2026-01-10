import app from './app';
import { connectToDB } from './db/connection';


const PORT = process.env.PORT || 5000;

app.get("/", (req,res)=>{
  res.send("Project Management Server is running");
});

connectToDB()
.then(()=>{
  app.listen(PORT, ()=>{
    console.log("Server running on port 5000")
  })
})
.catch((err)=>{
  console.log("error connecting to DB", err);
})

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
