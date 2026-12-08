/// <reference types="vitest/globals" />
import "@testing-library/jest-dom/vitest";

class ImmediatelyVisibleIntersectionObserver {
  private readonly onIntersect: IntersectionObserverCallback;
  constructor(onIntersect: IntersectionObserverCallback) {
    this.onIntersect = onIntersect;
  }
  observe(target: Element) {
    this.onIntersect([{ isIntersecting: true, target } as IntersectionObserverEntry], this as unknown as IntersectionObserver);
  }
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return [];
  }
}

vi.stubGlobal("IntersectionObserver", ImmediatelyVisibleIntersectionObserver);

if (!window.matchMedia) {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  }));
}

afterEach(() => {
  window.localStorage.clear();
});
