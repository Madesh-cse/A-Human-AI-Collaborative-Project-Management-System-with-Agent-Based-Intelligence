import type React from "react";
import defaultAuthur from "../../assets/defaultAuthur.png";
import { useEffect, useRef } from "react";
import axios from "axios";

interface step2workSpace {
  userName: string;
  setuserName: (value: string) => void;
  profileImage: File | null;
  setprofileImage: (file: File | null) => void;
  onNext: () => void;
  onPrev: () => void;
}

function Step2({
  userName,
  setuserName,
  profileImage,
  setprofileImage,
  onNext,
  onPrev,
}: step2workSpace) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleOpen = () => inputRef.current?.click();
  // create a dynamic approach if the workspace state contain the input the button want to get active
  const isActive = userName.length > 0;

  // state handling by updating the setworkspace_name
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.value.length <= 50) {
      setuserName(e.target.value);
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setprofileImage(e.target.files[0]);
    }
  };

  const preview = profileImage
    ? URL.createObjectURL(profileImage)
    : defaultAuthur;

  useEffect(() => {
    return () => {
      if (profileImage) URL.revokeObjectURL(preview);
    };
  }, [profileImage, preview]);

  // post the owner name and profile photo to the user

  const saveProfieHandle = async()=>{
    try{
      const token = localStorage.getItem("userAuthToken");
      if(!token){
        return alert("login expired")
      }

      // create a form data that hold the profile and username
      const formData = new FormData();
      formData.append("name", userName);

      if(profileImage){
        formData.append("avatar", profileImage)
      }

      // create update API of the profileImage 

      const response = await axios.put("http://localhost:5000/api/user/profile", formData, {
        headers:{
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data"
        }
      })

      console.log(response.data);

      onNext()
    }
    catch(err:any){

    }
  }

  return (
    <div className="client-workspace_first-content">
      <div className="client-workspace_main_content_title">
        <h1>What’s your name?</h1>
        <p>
          Adding your name and profile photo helps your teammates to recognise
          and connect with you more easily.
        </p>
        <div className="workspace_input">
          <input
            type="text"
            maxLength={50}
            placeholder="Name"
            onChange={handleChange}
          />
          <span className="counter">{userName.length}/50</span>
        </div>
        <div className="workspace_user_profile_img">
          <p className="profile-title">Your profile photo  <span>(optional)</span></p>
          <p className="profile-desc">
            Help your teammates to know that they’re talking to the right
            person.
          </p>
          <div className="profile-form">
            <div className="profile-preview" onClick={handleOpen}>
              <img src={preview} alt="Profile" />
            </div>
            <button type="button" className="upload-btn" onClick={handleOpen}>
              Upload photo
            </button>

            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              hidden
              onChange={handleImageChange}
            />
          </div>
        </div>
        <div className="workspace-btn">
          <button className="btn" onClick={onPrev}>
            Back
          </button>
          <button
            disabled={!isActive}
            className={isActive ? "show-btn" : "btn"}
            onClick={saveProfieHandle}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}

export default Step2;
