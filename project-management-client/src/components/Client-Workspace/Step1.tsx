interface StepOneprops {
  workspaceName: string;
  setworkspaceName: (value: string)=> void;
  onNext: () => void;
}

function Step1({ workspaceName, setworkspaceName, onNext }: StepOneprops) {
  // create a dynamic approach if the workspace state contain the input the button want to get active
  const isActive = workspaceName.length > 0;

  // state handling by updating the setworkspace_name
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.value.length <= 50) {
      setworkspaceName(e.target.value);
    }
  };
  return (
    <div className="client-workspace_first-content">
      <div className="client-workspace_main_content_title">
        <h1>What do you want to call your Slack workspace?</h1>
        <p>
          Choose something that your team will recognise, such as the name of
          your company or team.
        </p>
        <div className="workspace_input">
          <input
            type="text"
            maxLength={50}
            placeholder="e.g. A1 or A1 Marketing"
            onChange={handleChange}
          />
          <span className="counter">{workspaceName.length}/50</span>
        </div>
        <div className="workspace-btn">
          <button
            disabled={!isActive}
            className={isActive ? "show-btn" : "btn"}
            onClick={onNext}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}

export default Step1;
