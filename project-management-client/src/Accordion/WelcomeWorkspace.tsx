import { useState } from "react";
import { FiChevronDown, FiChevronUp } from "react-icons/fi";

interface AccordionItem {
  title: string;
  content: string;
}

const accordionData: AccordionItem[] = [
  {
    title: "AI-powered SlackBot",
    content: "Automate tasks, answer queries, and get insights from AI directly in your workspace."
  },
  {
    title: "Unlimited Message History",
    content: "Access your entire message history without any limitations or storage issues."
  },
  {
    title: "Simplified User Management",
    content: "Easily manage users, roles, and permissions in your workspace with minimal effort."
  },
  {
    title: "Group Meeting with AI Notes",
    content: "Hold group meetings and let AI summarize notes, action items, and key points automatically."
  },
];

export default function Step4Accordion() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const toggleAccordion = (index: number) => {
    setActiveIndex(activeIndex === index ? null : index);
  };

  return (
    <div className="step4-accordion">
      {accordionData.map((item, index) => (
        <div className="accordion-item" key={index}>
          <div
            className={`accordion-header ${activeIndex === index ? "active" : ""}`}
            onClick={() => toggleAccordion(index)}
          >
            <h4>{item.title}</h4>
            {activeIndex === index ? <FiChevronUp /> : <FiChevronDown />}
          </div>
          {activeIndex === index && (
            <div className="accordion-content">
              <p>{item.content}</p>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
