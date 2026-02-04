import axios from "axios";
import { useNavigate } from "react-router-dom";
import { disconnectSocket } from "../../Socket/Socket";

function Logout() {
 const navigate = useNavigate();
  const handleLogout = async () => {
    try {
      await axios.post("http://localhost:5000/api/user/logout", {});

      // disconnect the socket on Logout
      disconnectSocket();
      localStorage.clear();

      navigate("/login");
    } catch (err: any) {
      console.error("Logout failed", err);
    }
  };
  return (
    <div className="logout-container">
      <div className="logout-button">
        <button onClick={handleLogout}>Logout</button>
      </div>
    </div>
  );
}

export default Logout;
