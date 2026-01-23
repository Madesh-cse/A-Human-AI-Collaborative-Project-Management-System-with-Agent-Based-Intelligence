import { FaArrowRight } from "react-icons/fa";
import { FaArrowLeft } from "react-icons/fa6";
import { FaClockRotateLeft } from "react-icons/fa6";
import { IoSearch } from "react-icons/io5";
import { FaRegCircleQuestion } from "react-icons/fa6";

function SearchChatFn() {
  return (
    <div className="search-container">
      <div className="search-flex">
        <div className="first-content">
          <div className="first-content-flex">
            <div className="first-content-arrow">
              <span>
                <FaArrowRight />
              </span>
              <span>
                <FaArrowLeft />
              </span>
            </div>
            <p className="clock">
              <FaClockRotateLeft />
            </p>
            <div className="slack-search">
              <span className="search-icon">
                <IoSearch />
              </span>
              <input type="text" placeholder="Search" />
            </div>
            <div className="slackbot">
              <div className="slackbot-heart"></div>
            </div>
          </div>
        </div>
        <p className="questions">
          <FaRegCircleQuestion />
        </p>
      </div>
    </div>
  );
}

export default SearchChatFn;
