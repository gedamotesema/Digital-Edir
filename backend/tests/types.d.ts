/**
 * Global type declarations for tests
 */

declare global {
  var testUtils: {
    createMockUser: (overrides?: Record<string, any>) => any;
    createMockMember: (overrides?: Record<string, any>) => any;
    createMockFuneralCase: (overrides?: Record<string, any>) => any;
  };
}

export {};
