
/*
 * VISION Coach — Rule-Based Edition
 * No AI API, no API key, no external service.
 *
 * Features:
 * - Uses recorded goals and habits
 * - Suggests one realistic action
 * - Reads reflections without sending them anywhere
 * - Distinguishes unrecorded habits from missed habits
 * - Tracks completion locally
 */

const VisionCoach = (() => {
  const STORAGE_KEY = "vision_coach_state_v1";

  function readState() {
    try {
      return JSON.parse(
        localStorage.getItem(STORAGE_KEY) || "{}"
      );
    } catch {
      return {};
    }
  }

  function saveState(state) {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(state)
      );
    } catch (error) {
      console.warn("Could not save coach state:", error);
    }
  }

  function todayKey() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  }

  function getTodayState() {
    const state = readState();
    const today = todayKey();

    if (state.date !== today) {
      state.date = today;
      state.completed = false;
      state.dismissed = false;
      state.action = null;
      saveState(state);
    }

    return state;
  }

  function chooseAction(data = {}) {
    const goals = Array.isArray(data.goals)
      ? data.goals
      : [];

    const habits = Array.isArray(data.habits)
      ? data.habits
      : [];

    const reflections = Array.isArray(data.reflections)
      ? data.reflections
      : [];

    // An unrecorded habit is not automatically a missed habit.
    const unrecordedHabit = habits.find(
      habit =>
        habit.completedToday === undefined ||
        habit.completedToday === null
    );

    if (unrecordedHabit) {
      return {
        title: "Check in with one habit",
        action: `Take a moment to record whether you completed "${unrecordedHabit.name}".`,
        reason:
          "A clear record helps you understand your progress without making assumptions.",
        type: "habit-checkin"
      };
    }

    const incompleteHabit = habits.find(
      habit => habit.completedToday === false
    );

    if (incompleteHabit) {
      return {
        title: "Take one small step",
        action: `Try a manageable version of "${incompleteHabit.name}" today.`,
        reason:
          "A smaller action can make it easier to restart. Choose a version that feels realistic.",
        type: "habit"
      };
    }

    const incompleteGoal = goals.find(
      goal => goal.completed !== true &&
        goal.status !== "completed"
    );

    if (incompleteGoal) {
      return {
        title: "Move one goal forward",
        action: `Spend 5 minutes deciding the next step for "${incompleteGoal.title || incompleteGoal.name}".`,
        reason:
          "Breaking a larger goal into a small next step makes progress easier to approach.",
        type: "goal"
      };
    }

    if (reflections.length > 0) {
      return {
        title: "Reflect on your progress",
        action:
          "Write one sentence about something you learned or want to improve.",
        reason:
          "Reflection helps you decide what to keep, change or try next.",
        type: "reflection"
      };
    }

    return {
      title: "Start with one minute",
      action:
        "Choose one thing that matters to you and spend one minute moving it forward.",
      reason:
        "You don't need a perfect plan to begin. Start small and adjust as you learn.",
      type: "starter"
    };
  }

  function getRecommendation(data = {}) {
    const state = getTodayState();

    if (!state.action) {
      state.action = chooseAction(data);
      saveState(state);
    }

    return {
      ...state.action,
      completed: Boolean(state.completed),
      date: state.date
    };
  }

  function completeAction() {
    const state = getTodayState();
    state.completed = true;
    state.completedAt = new Date().toISOString();
    saveState(state);

    return {
      success: true,
      message: "Small step recorded. Keep building at your own pace."
    };
  }

  function refreshRecommendation(data = {}) {
    const state = getTodayState();

    // Do not replace a completed action.
    if (state.completed) {
      return getRecommendation(data);
    }

    state.action = chooseAction(data);
    saveState(state);

    return getRecommendation(data);
  }

  function resetToday() {
    const state = getTodayState();
    state.action = null;
    state.completed = false;
    state.dismissed = false;
    saveState(state);
  }

  return {
    getRecommendation,
    completeAction,
    refreshRecommendation,
    resetToday
  };
})();

if (typeof window !== "undefined") {
  window.VisionCoach = VisionCoach;
}
