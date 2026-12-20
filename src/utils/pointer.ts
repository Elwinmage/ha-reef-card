/**
 * Pointer capture that never breaks a gesture.
 *
 * `setPointerCapture` throws `NotFoundError` when the pointer is no longer
 * active: a pointer cancelled by the browser (scroll, palm rejection), a
 * pointer released before the handler ran, or the synthetic events of the
 * tests (jsdom implements it to the spec since 31.1). The drag then goes on
 * without capture: it only stops following the pointer once it leaves the
 * element, which is far better than not starting at all.
 */

/**
 * Capture a pointer on an element when it can be.
 * @param target: the element to capture on (nothing done without one)
 * @param pointer_id: the id of the pointer of the event
 * @return true when the pointer was captured
 */
export function capture_pointer(
  target: Element | null | undefined,
  pointer_id: number,
): boolean {
  if (!target || typeof target.setPointerCapture !== "function") return false;
  try {
    target.setPointerCapture(pointer_id);
    return true;
  } catch {
    return false;
  }
}

/**
 * Release a captured pointer, already released or not.
 * @param target: the element holding the capture
 * @param pointer_id: the id of the pointer of the event
 */
export function release_pointer(
  target: Element | null | undefined,
  pointer_id: number,
): void {
  if (!target || typeof target.releasePointerCapture !== "function") return;
  try {
    target.releasePointerCapture(pointer_id);
  } catch {
    // Already released (or never captured)
  }
}
