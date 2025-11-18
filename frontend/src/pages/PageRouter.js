import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "./Home/index.jsx";
import Result from "./Result/index.jsx";
import Preducrion from "./predection/index.jsx";

function PageRouter() {
  return (
    <Router>
      
      
      

      
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/Result" element={<Result />} />
        <Route path="/Preduction" element={<Preducrion />} />
      </Routes>
     
    </Router>
  );
}

export default PageRouter;
