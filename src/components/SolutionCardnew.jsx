import React from "react";
import LearnMore from "./LearnMore";
import { NavLink } from "react-router";

const SolutionCardnew = ({ iconsURL, title, desc, navLink }) => {
  return (
    <NavLink to={`/${navLink}`}>
      {/* // <NavLink to={`/${navLink}`}> */}
      <div className="solutionCardNew  gap-2 lg:gap-3">
        <div className="">
          <img src={iconsURL} alt="" className="h-5 lg:h-6" />
        </div>

        <h2
          className="text-lg lg:text-xl"
          style={{ fontFamily: "Gilroy, sans-serif", fontWeight: 500 }}
        >
          {title}
        </h2>

        <p
          className="text-sm lg:text-sm"
          style={{ fontFamily: "Gilroy, sans-serif", fontWeight: 400 }}
        >
          {desc}
        </p>
        <LearnMore />
      </div>
    </NavLink>
  );
};

export default SolutionCardnew;
