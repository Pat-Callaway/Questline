import { useEffect, useState } from "react";
import { C } from "../theme";

const LEGEND = {
  ".": null,
  "#": "#1a1c2c",
  "S": "#f0b98d",
  "A": C.purple,
  "Y": C.yellow,
};

const IDLE = [
  [
    "...#####...",
    "..#SSSSS#..",
    "..#S#.#S#..",
    "..#SSSSS#..",
    "...#SSS#...",
    "..#AAAAA#..",
    ".#AAAAAAA#.",
    ".#AA###AA#.",
    ".#AA###AA#.",
    "..#AAAAA#..",
    "...#A.A#...",
    "..##...##..",
    ".##.....##.",
  ],
];

const WORKING = [
  [
    "...#####...",
    "..#SSSSS#..",
    "..#S#.#S#..",
    "..#SSSSS#..",
    "..Y#SSS#...",
    ".YY#AAAAA#.",
    "..#AAAAAAA#",
    ".#AA###AA#.",
    ".#AA###AA#.",
    "..#AAAAA#..",
    "...#A..A...",
    "..##..##...",
    ".##....##..",
  ],
  [
    "...#####...",
    "..#SSSSS#..",
    "..#S#.#S#..",
    "..#SSSSS#..",
    "...#SSS#Y..",
    ".#AAAAA#YY.",
    "#AAAAAAA#..",
    ".#AA###AA#.",
    ".#AA###AA#.",
    "..#AAAAA#..",
    "...A..A#...",
    "..##..##...",
    ".##....##..",
  ],
];

const CELEBRATE = [
  [
    "Y..#####..Y",
    ".#SSSSS#...",
    "..#S#.#S#..",
    "..#SSSSS#..",
    "...#SSS#...",
    "..#AAAAA#..",
    ".#AAAAAAA#.",
    ".#AA###AA#.",
    ".#AA###AA#.",
    "..#AAAAA#..",
    "...#A.A#...",
    "..##...##..",
    "............",
  ],
  [
    "...#####...",
    "..#SSSSS#..",
    "..#S#.#S#..",
    "..#SSSSS#..",
    "...#SSS#...",
    "..#AAAAA#..",
    ".#AAAAAAA#.",
    ".#AA###AA#.",
    ".#AA###AA#.",
    "..#AAAAA#..",
    "..#A...A#..",
    ".##.....##.",
    "............",
  ],
];

const FRAMES_BY_STATE = {
  idle: IDLE,
  working: WORKING,
  celebrate: CELEBRATE,
};

const PIXEL_SIZE = 4;

export default function PixelSprite({ state = "idle" }) {
  const [frameIndex, setFrameIndex] = useState(0);
  const frames = FRAMES_BY_STATE[state] || IDLE;

  useEffect(() => {
    setFrameIndex(0);
    if (frames.length < 2) return;
    const intervalMs = state === "celebrate" ? 300 : 450;
    const id = setInterval(() => {
      setFrameIndex((i) => (i + 1) % frames.length);
    }, intervalMs);
    return () => clearInterval(id);
  }, [state]);

  const rows = frames[frameIndex % frames.length];
  const cols = rows[0].length;

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: `repeat(${cols}, ${PIXEL_SIZE}px)`,
        gridTemplateRows: `repeat(${rows.length}, ${PIXEL_SIZE}px)`,
        margin: "0 auto 14px",
        imageRendering: "pixelated",
        width: "fit-content",
      }}
    >
      {rows.flatMap((row, r) =>
        row.split("").map((ch, c) => (
          <div
            key={`${r}-${c}`}
            style={{
              width: PIXEL_SIZE,
              height: PIXEL_SIZE,
              background: LEGEND[ch] || "transparent",
            }}
          />
        ))
      )}
    </div>
  );
}
