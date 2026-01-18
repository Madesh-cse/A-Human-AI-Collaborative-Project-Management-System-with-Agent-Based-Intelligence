import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:5000/api",
  withCredentials: true
});

api.interceptors.request.use((config)=>{
  const token = localStorage.getItem("userAuthToken");
  if(token){
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export const FetchInvites = async()=>{
  const response = await api.get("/workspace/invites");
  return response.data;
};

export const AcceptInvite = async(inviteId: string)=>{
  const response = await api.post(`/workspace/invites/${inviteId}/accept`);
  return response.data
}