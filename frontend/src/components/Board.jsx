import React from "react";

const Board = ({ board, handleCellClick }) => {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(3, 120px)",
        gridGap: "5px",
        margin: "20px auto",
      }}
    >
      {board.map((cell, index) => (
        <button
          key={index}
          onClick={() => handleCellClick(index)}
          style={{
            width: "120px",
            height: "120px",
            fontSize: "3rem",
            fontWeight: "bold",
            cursor: cell ? "not-allowed" : "pointer",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          {cell}
        </button>
      ))}
    </div>
  );
};

export default Board;
