
import "@testing-library/jest-dom/vitest";
import { afterEach, vi } from "vitest";
import { cleanup } from "@testing-library/react";

function createMemoryStorage() {
  const store = new Map();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key) {
      return store.has(String(key)) ? store.get(String(key)) : null;
    },
    key(index) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key) {
      store.delete(String(key));
    },
    setItem(key, value) {
      store.set(String(key), String(value));
    },
  };
}

if (typeof globalThis.localStorage === "undefined" || typeof globalThis.localStorage?.clear !== "function") {
  const ls = createMemoryStorage();
  Object.defineProperty(globalThis, "localStorage", { value: ls, configurable: true, writable: true });
  if (typeof window !== "undefined") {
    Object.defineProperty(window, "localStorage", { value: ls, configurable: true, writable: true });
  }
}

if (typeof globalThis.sessionStorage === "undefined" || typeof globalThis.sessionStorage?.clear !== "function") {
  const ss = createMemoryStorage();
  Object.defineProperty(globalThis, "sessionStorage", { value: ss, configurable: true, writable: true });
  if (typeof window !== "undefined") {
    Object.defineProperty(window, "sessionStorage", { value: ss, configurable: true, writable: true });
  }
}

class MockIntersectionObserver {
  constructor(callback) {
    this.callback = callback;
  }

  observe(target) {
    this.callback(
      [{ isIntersecting: true, target, intersectionRatio: 1 }],
      this
    );
  }

  unobserve() {}
  disconnect() {}
  takeRecords() {
    return [];
  }
}

class MockResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

globalThis.IntersectionObserver =
  globalThis.IntersectionObserver || MockIntersectionObserver;

globalThis.ResizeObserver =
  globalThis.ResizeObserver || MockResizeObserver;

window.matchMedia =
  window.matchMedia ||
  ((query) => ({
    matches: false,
    media: query,
    addEventListener() {},
    removeEventListener() {},
    addListener() {},
    removeListener() {},
    dispatchEvent() {
      return false;
    },
  }));

window.scrollTo = () => {};

Element.prototype.scrollIntoView =
  Element.prototype.scrollIntoView ||
  function () {};

if (typeof HTMLCanvasElement !== "undefined") {
  HTMLCanvasElement.prototype.getContext = function () {
    return null;
  };
}

afterEach(() => {
  cleanup();
  localStorage.clear();
  sessionStorage.clear();
  vi.restoreAllMocks();
  document.documentElement.removeAttribute("data-theme");
});
