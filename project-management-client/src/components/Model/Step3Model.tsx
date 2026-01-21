import { forwardRef, useImperativeHandle } from "react";
import { useRef } from "react";

export interface SkipStep3Process {
  open: () => void;
  close: () => void;
}

interface SkipBTN{
    skip:()=>void
}


//forwardRef is used to pass ref from parent component to child component
const Step3Model = forwardRef<SkipStep3Process, SkipBTN>(({skip}, ref) => {
  // useRef is used to update the element directly withot re-rendering the component other parts of the component
  const modelRef = useRef<HTMLDivElement>(null);

  useImperativeHandle(ref, () => ({
    open: () => {
      modelRef.current?.classList.add("show");
    },
    close: () => {
      modelRef.current?.classList.remove("show");
    },
  }));

  const handleModelClose = () => {
    modelRef.current?.classList.remove("show");
  };

  const handleSkipProcess = ()=>{
    skip()
  }

  return (
    <div ref={modelRef} className="step3-skip-modal">
      <div className="skip-3-modal-box">
        <h3>Skip without inviting?</h3>
        <p>
          To really get a feel for Slack – and to see all the ways that it can
          simplify your team’s work – you’ll need a few colleagues here.
        </p>
        {/* button to close the model */}
        <div className="model-btn">
          <button className="skip-3-btn" onClick={handleModelClose}>
            Cancel
          </button>
          <button className="skip-3-btn-link" onClick={handleSkipProcess} >
            Skip  step
          </button>
        </div>
      </div>
    </div>
  );
});

export default Step3Model;
