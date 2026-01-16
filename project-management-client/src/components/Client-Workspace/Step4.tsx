import { MdArrowForward } from "react-icons/md";
import Step4Accordion from "../../Accordion/WelcomeWorkspace";
import { RiSparklingFill } from "react-icons/ri";

interface Step4Props {
  workspaceName: string;
  onFinish: () => void;
}

function Step4({ onFinish }: Step4Props) {
  return (
    <div className="step4-container">
      <div className="client-workspace_first-content">
        <p>Your workspace is ready to go! <RiSparklingFill/></p>
        <div className="client-workspace_main_content_title step4">
          <h1>Start with Business+</h1>
          <div className="step4-accordion-content">
            <Step4Accordion />
          </div>
          <div className="decoration-container">
            <div className="decoration-content"> 
              <div className="decoration-flex">
                <img src="https://a.slack-edge.com/bv1-13-br/gift-box-6a82737.svg" alt="" />
                <div className="decoration-description">
                  <h3>55%*</h3>
                  <div className="decoration-discount">
                     <span>$668.25 </span>
                     <span className="wrong-price"> Rs 1,485</span>
                     "per person/month"
                  </div>
                </div>
              </div>
              <button className="start-business-btn">Start with Business</button>
            </div>
          </div>
          {/* Action Button */}
          <div className="workspace-btn-step4">
            <button className="show-btn" onClick={onFinish}>
              Go to Workspace <MdArrowForward />
            </button>
          </div>
        </div>
      </div>
      <div>
        <h1>Madesh</h1>
      </div>
    </div>
  );
}

export default Step4;
