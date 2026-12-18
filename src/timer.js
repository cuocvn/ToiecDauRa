/**
 * Active question timer (M2.4):
 * Counts elapsed seconds from question display until submission,
 * automatically pausing when the document tab is hidden (visibilitychange).
 */

export function createQuestionTimer({
  doc = globalThis.document,
  nowFn = () => Date.now(),
  onTick = null
} = {}) {
  let accumulatedMs = 0;
  let runningSince = null;
  let stopped = false;
  let pausedByVisibility = false;
  let intervalId = null;

  function isDocHidden() {
    return Boolean(doc && (doc.hidden || doc.visibilityState === "hidden"));
  }

  function getElapsedMs() {
    if (runningSince !== null) {
      return accumulatedMs + Math.max(0, nowFn() - runningSince);
    }
    return accumulatedMs;
  }

  function getElapsedSeconds() {
    return Math.round(getElapsedMs() / 1000);
  }

  function notify() {
    if (typeof onTick === "function") {
      onTick({
        elapsedMs: getElapsedMs(),
        elapsedSeconds: getElapsedSeconds(),
        paused: pausedByVisibility || stopped,
        stopped
      });
    }
  }

  function pauseInternal() {
    if (runningSince !== null) {
      accumulatedMs += Math.max(0, nowFn() - runningSince);
      runningSince = null;
    }
  }

  function resumeInternal() {
    if (!stopped && runningSince === null) {
      runningSince = nowFn();
    }
  }

  function handleVisibilityChange() {
    if (stopped) return;
    if (isDocHidden()) {
      pausedByVisibility = true;
      pauseInternal();
    } else {
      pausedByVisibility = false;
      resumeInternal();
    }
    notify();
  }

  function start() {
    stopped = false;
    accumulatedMs = 0;
    pausedByVisibility = isDocHidden();
    runningSince = pausedByVisibility ? null : nowFn();
    if (doc && typeof doc.addEventListener === "function") {
      doc.addEventListener("visibilitychange", handleVisibilityChange);
    }
    if (typeof setInterval === "function" && typeof onTick === "function") {
      intervalId = setInterval(notify, 500);
    }
    notify();
  }

  function stop() {
    if (!stopped) {
      pauseInternal();
      stopped = true;
      if (doc && typeof doc.removeEventListener === "function") {
        doc.removeEventListener("visibilitychange", handleVisibilityChange);
      }
      if (intervalId !== null) {
        clearInterval(intervalId);
        intervalId = null;
      }
      notify();
    }
    return getElapsedSeconds();
  }

  function destroy() {
    stop();
  }

  return {
    start,
    stop,
    destroy,
    getElapsedMs,
    getElapsedSeconds,
    isPaused: () => pausedByVisibility || stopped,
    // Exposed for deterministic testing
    _handleVisibilityChange: handleVisibilityChange
  };
}
