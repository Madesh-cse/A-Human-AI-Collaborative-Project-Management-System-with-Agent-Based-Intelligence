import { NavLink } from "react-router-dom";
import { TbWorld } from "react-icons/tb";
import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { connectSocket } from "../../Socket/Socket";
import LoginLogo from "../../assets/LoginLogo.png";

function Login() {
  const navigate = useNavigate() as any;
  // create a sate for authentication data in variable state
  const [authuserData, setauthuserData] = useState({
    email: "",
    password: ""
  });
  // error state to store validation errors
  const [error, seterror] = useState<string>("");
  // loading state
  const [loading, setloading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setauthuserData({
      ...authuserData,
      [name]: value,
    });
  };

  const handleAuthSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    seterror("");
    setloading(true);
    try {
      // send a post request to the server for authentication
      const response = await axios.post(
        "http://localhost:5000/api/user/login",
        authuserData,
        {
          withCredentials: true,
        },
      );
      const { accessToken, user } = response.data;
      console.log("Login successful", response.data);

      // store the token in the local storage for session management
      localStorage.setItem("userAuthToken", accessToken);

      // option to store the user data in the local storage
      localStorage.setItem("userDetails", JSON.stringify(user));

      // connect the socket after Login
      connectSocket(accessToken);
      setauthuserData({
        email: "",
        password: "",
      });

      // Handle the workspace List
      const workspaceResponse = await axios.get(
        "http://localhost:5000/api/workspace/my-workspace",
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
          withCredentials: true,
        },
      );

      const workspaces = workspaceResponse.data.workspaces;

      if (workspaces.length === 0) {
        navigate("/client-workspace");
      } else {
        navigate("/client-workspace/list");
      }
    } catch (err: any) {
      seterror(err.response.data.message || "An error occured during login");
      console.error("Login failed", err.response.data);
    } finally {
      setloading(false);
    }
  };

  return (
    <section>
      <div className="register">
        <div className="register__container">
          <div className="flex-part-1">
            <div className="register__img-box">
              <img src={LoginLogo} alt="lOGO" />
            </div>
          </div>
          <div className="flex-part-2">
            <div className="Project-title">
              <h1>EchoNexus</h1>
            </div>
            <div className="register__title">
              <h1>Enter your email address to access your </h1>
              <span>WorkSpace</span>
            </div>
            <div className="register__description">
              <p>
                We suggest using the <b>email address that you use at work.</b>
              </p>
            </div>
            <div className="register__form">
              <form action="" onSubmit={handleAuthSubmit}>
                <div className="Email">
                  <input
                    type="email"
                    name="email"
                    value={authuserData.email}
                    placeholder="name@work-email.com"
                    onChange={handleChange}
                    autoComplete="off"
                  />
                  {error && <p className="error-text">{error}</p>}
                </div>
                <div className="Email">
                  <input
                    type="password"
                    name="password"
                    value={authuserData.password}
                    placeholder="password"
                    onChange={handleChange}
                  />
                  {error && <p className="error-text">{error}</p>}
                </div>
                <button type="submit" disabled={loading}>
                  {loading ? "Loading..." : "Login"}
                </button>
              </form>
              <div className="divider">
                <span>OTHER OPTIONS</span>
              </div>
              <div className="Other-platform">
                <NavLink to="/">
                  <img
                    src="https://upload.wikimedia.org/wikipedia/commons/thumb/c/c1/Google_%22G%22_logo.svg/1200px-Google_%22G%22_logo.svg.png"
                    alt=""
                  />
                </NavLink>
                <NavLink to="/">
                  <img
                    src="https://upload.wikimedia.org/wikipedia/commons/f/fa/Apple_logo_black.svg"
                    alt=""
                  />
                </NavLink>
              </div>
              {/* <div className="about-content">
                <p>
                  By entering your email address and continuing, you will either
                  create a new workspace or be directed <br /> to any existing
                  workspaces or invitations associated with your email.
                </p>
                <p className="para2">
                  By creating a workspace, you’re agreeing to our main services
                  agreement, user terms of service and <br /> Slack supplemental
                  terms. Additional disclosures are available in our privacy
                  policy and cookie policy.
                </p>
              </div> */}
              <div className="Existing-content">
                <p>Already using Slack?</p>
                <NavLink to="/">Sign Up as a new user</NavLink>
              </div>
            </div>
            <div className="footer">
              <NavLink to="/">Privacy & terms</NavLink>
              <NavLink to="/">Contact us</NavLink>
              <NavLink to="/">
                {" "}
                <span>
                  <TbWorld />
                </span>
                Change region
              </NavLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Login;
