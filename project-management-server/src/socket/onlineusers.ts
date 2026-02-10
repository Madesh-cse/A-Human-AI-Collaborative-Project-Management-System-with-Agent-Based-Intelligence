
// map the userid abd the socketid
const onlineUsers = new Map<string,string>();

export const addOnlineUser = (userId: string, socketId:string)=>{
    onlineUsers.set(userId,socketId)
}

export const removeOnlineUser = (userId: string) => {
  onlineUsers.delete(userId);
};

export const getUserSocket = (userId: string) => {
  return onlineUsers.get(userId);
};