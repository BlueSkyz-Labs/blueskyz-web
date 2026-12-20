/**
 * Launch page (2026-12-21): the try-it ledger, the launch film, the task
 * guide, the four facts, the feedback sheet and the hero's hook, chips and
 * note are new content outside the chapters. The profile height ratchets
 * (ux-u4, v8-w3) keep measuring the chapter layout, so these boxes are
 * excluded the same way the journal link and the maker section are.
 * Runs in the page: pass it to `page.evaluate`.
 */
export const launchSectionsHeight = (): number =>
  [...document.querySelectorAll<HTMLElement>("[data-launch-section]")].reduce(
    (sum, el) => {
      const style = getComputedStyle(el);
      return (
        sum +
        el.getBoundingClientRect().height +
        parseFloat(style.marginTop) +
        parseFloat(style.marginBottom)
      );
    },
    0,
  );
