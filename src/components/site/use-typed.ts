"use client";

import { useCallback, useRef, useState } from "react";

/**
 * State for a field the page can be showing before its scripts have arrived (a slow connection).
 * What the customer already typed or chose is taken over when the form wakes up, instead of being wiped by the empty first state.
 * Put `ref` on the element; `read` says what is chosen in it (its value, unless told otherwise).
 */
export function useTyped<E extends Element = HTMLInputElement>(initial: string, read?: (el: E) => string | undefined) {
  const [value, setValue] = useState(initial);
  const first = useRef({ initial, read, done: false });
  const ref = useCallback((el: E | null) => {
    const f = first.current;
    if (!el || f.done) return;
    f.done = true;
    const typed = f.read ? f.read(el) : (el as unknown as { value?: string }).value;
    if (typed && typed !== f.initial) setValue(typed);
  }, []);
  return [value, setValue, ref] as const;
}
