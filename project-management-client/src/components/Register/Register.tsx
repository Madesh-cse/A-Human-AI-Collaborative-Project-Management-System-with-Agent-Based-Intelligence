import { NavLink } from "react-router-dom";
import { TbWorld } from "react-icons/tb";
import { useState, useRef } from "react";
import axios from "axios";
import SuccessFullModel from "../Model/RegisterModel";
import type { SuccessfulModelRef } from "../Model/RegisterModel";
import Logo from "../../assets/Gemini_Generated_Image_v7djvpv7djvpv7dj.png"

function Register() {
  const modelRef = useRef<SuccessfulModelRef>(null);
  // State to store user data
  const [userData, setuserData] = useState({
    name: "",
    email: "",
    password: "",
  });

  // error state to store validation errors
  const [error, seterror] = useState<{ [key: string]: string }>({});

  const validate = () => {
    const newErrors: any = {};

    // validate name, email, password
    if (!userData.name.trim()) {
      newErrors.name = "Name is required";
    }

    // email validation
    if (!userData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (userData.email) {
      // regec for email validation address
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(userData.email)) {
        newErrors.email = "Invalid email address or Format";
      }
    }

    // password validation
    if (!userData.password.trim()) {
      newErrors.password = "Password is required";
    } else if (userData.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters long";
    }

    // set or update the error state
    seterror(newErrors);
    // return true if there are no errors
    return Object.keys(newErrors).length === 0;
  };

  // Handle input change
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // extract name and value from the event target
    const { name, value } = e.target;
    // update the state
    setuserData({
      //copy the previous state
      ...userData,
      [name]: value,
    });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    console.log(userData);
    // If validation fails return not to submit the  form
    if (!validate()) {
      return;
    }

    const response = await axios.post(
      "http://localhost:5000/api/user/signup",
      userData,
    );
    console.log(response.data);
    setuserData({
      name: "",
      email: "",
      password: "",
    });

    // alert("User Registered Successfully");

    modelRef.current?.open();
  };

  return (
    <section>
      <div className="register">
        <div className="register__container">
          <div className="flex-part-1">
            <div className="register__img-box">
              <img
                src={Logo}
                alt="project-Logo"
              />
            </div>
          </div>
          <div className="flex-part-2">
            <div className="Project-title">
              <h1>EchoNexus</h1>
            </div>
            <div className="register__title">
              <h1>First of all, Enter Your Email</h1>
              <span>Address</span>
            </div>
            <div className="register__description">
              <p>
                We suggest using the <b>Email address that you use at work.</b>
              </p>
            </div>
            <div className="register__form">
              <form action="" onSubmit={handleSubmit}>
                <div className="Email">
                  <input
                    type="text"
                    name="name"
                    value={userData.name}
                    placeholder="name"
                    onChange={handleChange}
                  />
                  {error.name && <p className="error-text">{error.name}</p>}
                </div>
                <div className="Email">
                  <input
                    type="email"
                    name="email"
                    value={userData.email}
                    placeholder="name@work-email.com"
                    onChange={handleChange}
                  />
                  {error.email && <p className="error-text">{error.email}</p>}
                </div>
                <div className="Email">
                  <input
                    type="password"
                    name="password"
                    value={userData.password}
                    placeholder="password"
                    onChange={handleChange}
                  />
                  {error.password && (
                    <p className="error-text">{error.password}</p>
                  )}
                </div>
                <button type="submit">Continue</button>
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
                <NavLink to="/login">Sign in to an existing workspace</NavLink>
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
      </div>
      <SuccessFullModel ref={modelRef} />
    </section>
  );
}

export default Register;
