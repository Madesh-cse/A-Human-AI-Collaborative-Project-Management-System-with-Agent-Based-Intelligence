import { forwardRef, useImperativeHandle, useRef } from "react";
import { useNavigate } from "react-router-dom";

export interface SuccessfulModelRef {
  // define a method to open and close the model
  open: () => void;
  close: () => void;
}

// forwardRef is used to pass ref from parent component to child component
const SuccessFullModel = forwardRef<SuccessfulModelRef>((_, ref) => {
  const navigate = useNavigate();
  // useRef is used to update the element directly withot re-rendering the component other parts of the component
  const modelRef = useRef<HTMLDivElement>(null);
  // use imperative handle to expose open and close methods to parent component
  // customize the instance value that is exposed to parent components when using ref
  useImperativeHandle(ref, () => ({
    open: () => {
      // add show class to the model div
      modelRef.current?.classList.add("show");
    },
    close: () => {
      modelRef.current?.classList.remove("show");
    },
  }));

  const handleClose = () => {
    //naviagate to login page on close
    navigate("/login");
  };
  return (
    <div ref={modelRef} className="success-modal">
      <div className="modal-box">
        <div className="icon success-icon">
          <span>✓</span>
        </div>
        <h3>Registration Successful!</h3>
        <p>
          Your account has been created successfully. You can now log in and
          start exploring the platform
        </p>
        <div className="actions">
          <button className="primary-btn" onClick={handleClose}>
            Continue
          </button>
        </div>
      </div>
    </div>
  );
});

export default SuccessFullModel;
