import { useEffect, useRef } from 'react';

// Dialogs can be stacked (for example, the delete confirmation opens on top
// of the application details). Escape should close only the top one, so the
// open dialogs register here in the order they open.
const stack = [];

function handleKey(e) {
  if (e.key === 'Escape' && stack.length > 0) {
    stack[stack.length - 1].current();
  }
}

// Calls onEscape when the user presses Escape while this dialog is on top.
export default function useEscape(onEscape) {
  const ref = useRef(onEscape);
  useEffect(() => {
    ref.current = onEscape;
  });

  useEffect(() => {
    stack.push(ref);
    if (stack.length === 1) document.addEventListener('keydown', handleKey);
    return () => {
      stack.splice(stack.indexOf(ref), 1);
      if (stack.length === 0) document.removeEventListener('keydown', handleKey);
    };
  }, []);
}
