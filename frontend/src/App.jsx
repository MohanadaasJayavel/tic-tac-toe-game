import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Lobby from "./components/Lobby";
import Game from "./components/Game";

function App() {
  return (
    <Router>
      <div className="bg-gray-100 min-h-screen flex flex-col items-center">
        <Routes>
          <Route path="/" element={<Lobby />} />
          <Route path="/game/:gameId" element={<Game />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
