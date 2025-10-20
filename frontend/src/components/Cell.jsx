import React from "react";

export default function Cell({ value, onClick }) {
  return (
    <button
      onClick={onClick}
      className="w-28 h-28 text-4xl font-bold border-2 border-gray-700 hover:bg-gray-200 flex items-center justify-center"
      style={{ cursor: value ? "not-allowed" : "pointer" }}
    >
      {value}
    </button>
  );
}
