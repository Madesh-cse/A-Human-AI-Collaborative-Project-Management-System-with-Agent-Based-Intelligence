import {io} from "socket.io-client"

const socket = io("http://localhost:5000", {
  withCredentials: true,
  auth:{
     token: localStorage.getItem("userAuthToken")
    },
  transports: ["polling", "websocket"]
});


export default socket