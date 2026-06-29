import React from "react";

const LearnMore = () => {
  return (
    <span className="learnMore cursor-pointer" style={{fontFamily:"Gilroy, sans-serif", fontWeight:600}}>
      Learn more{" "}
      <img
        src="./src/assets/icons/yellowArrow.png"
        alt=""
        className="ml-1 inline h-3"
      />
    </span>
  );
};

export default LearnMore;
