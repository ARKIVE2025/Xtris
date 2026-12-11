# Levels

Each floor is a data file (`level1.js` … `level4.js`) loaded before
`js/game.js`. The engine reads: id/name/floorNo, world width, start,
escape phone, elevator or final phone, objective (`search`, `hack`, or
`escape`), rooms, search spots, hide zones, terminals, cameras, worker
count and possession timings. A new board is new data in the same shape,
registered in `index.html`, `js/levelselect.js` and `sw.js`.
