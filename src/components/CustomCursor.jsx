import { useEffect, useState } from "react";
import brush from "../assets/brush.png";

export default function CustomCursor() {
  const [position, setPosition] = useState({
    x: 0,
    y: 0,
  });

  const [visible, setVisible] = useState(false);

  const isTouchDevice =
    typeof window !== "undefined" &&
    ("ontouchstart" in window || navigator.maxTouchPoints > 0);

  useEffect(() => {
    if (isTouchDevice) return;

    const moveCursor = (e) => {
      setPosition({
        x: e.clientX,
        y: e.clientY,
      });

      if (!visible) {
        setVisible(true);
      }
    };

    const hideCursor = (e) => {
      // Sirf tab hide karo jab cursor browser window ke bahar chala jaye
      if (
        e.relatedTarget === null &&
        (e.clientX <= 0 ||
          e.clientY <= 0 ||
          e.clientX >= window.innerWidth ||
          e.clientY >= window.innerHeight)
      ) {
        setVisible(false);
      }
    };

    window.addEventListener("mousemove", moveCursor);
    window.addEventListener("mouseout", hideCursor);

    return () => {
      window.removeEventListener("mousemove", moveCursor);
      window.removeEventListener("mouseout", hideCursor);
    };
  }, [isTouchDevice]);

  if (isTouchDevice) {
    return null;
  }

  return (
    <img
      src={brush}
      alt="cursor"
      draggable={false}
      style={{
        position: "fixed",
        left: `${position.x}px`,
        top: `${position.y}px`,
        width: "20px",
        height: "20px",
        pointerEvents: "none",
        zIndex: 99999,
        transform: "translate(-50%, -50%)",
        userSelect: "none",

        opacity: visible ? 1 : 0,
        transition: "opacity 0.15s ease",
      }}
    />
  );
}