import "@testing-library/jest-dom";

// Each test starts with an empty cart / theme preference.
beforeEach(() => {
  window.localStorage.clear();
});
