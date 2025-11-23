import dotenv from "dotenv";
dotenv.config();
import express from 'express';
import cors from 'cors';
import connectDB from './config/db.js';
import bodyParser from 'body-parser';
import router from './routes/authRoutes.js';
import patientrouter from "./routes/Patient.js";
import responseHandler from "./middleware/response.js";
import appointmentrouter from "./routes/appointmentRoutes.js";
import doctorrouter from "./routes/doctorRoutes.js";



const app = express();
const PORT = process.env.PORT || 8000;


app.use(cors({
  origin: "http://localhost:5173",
  credentials: true,
  
}));
app.use(express.json());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({extended:true}));

app.use(responseHandler);

connectDB();


app.use('/api/auth', router)
app.use("/api/patient",patientrouter)
app.use("/api/appointments",appointmentrouter);
app.use("/api/doctor", doctorrouter);


// Server
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
