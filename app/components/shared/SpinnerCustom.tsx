import React from "react";
import "./SpinnerCustom.css"; // Assuming the CSS is saved in this file

const SpinnerCustom = () => {
  return (
    <div className="three-body">
      <div className="three-body__dot"></div>
      <div className="three-body__dot"></div>
      <div className="three-body__dot"></div>
    </div>
  );
};

export default SpinnerCustom;
