// backend/utils/checkWinner.js
// Pure function that checks board and returns 'X' or 'O' if winner, 'draw' if draw, or null otherwise
function checkWinner(board) {
  const lines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ];
  for (const [a, b, c] of lines) {
    if (board[a] && board[a] === board[b] && board[a] === board[c])
      return board[a];
  }
  if (board.every(Boolean)) return "draw";
  return null;
}

module.exports = checkWinner;
