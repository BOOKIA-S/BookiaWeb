import { registerServiceWorker } from './registerServiceWorker';

function fakeWindow() {
  const listeners = {};
  return {
    addEventListener: vi.fn((name, fn) => {
      listeners[name] = fn;
    }),
    fire: (name) => listeners[name](),
  };
}

describe('registerServiceWorker', () => {
  it('does nothing outside production', () => {
    const register = vi.fn();
    const windowRef = fakeWindow();
    const ok = registerServiceWorker({
      enabled: false,
      navigatorRef: { serviceWorker: { register } },
      windowRef,
    });
    expect(ok).toBe(false);
    expect(windowRef.addEventListener).not.toHaveBeenCalled();
  });

  it('does nothing when the browser has no service workers', () => {
    expect(
      registerServiceWorker({ enabled: true, navigatorRef: {}, windowRef: fakeWindow() }),
    ).toBe(false);
  });

  it('registers /sw.js after the page loads', async () => {
    const register = vi.fn().mockResolvedValue({});
    const windowRef = fakeWindow();
    const ok = registerServiceWorker({
      enabled: true,
      navigatorRef: { serviceWorker: { register } },
      windowRef,
    });
    expect(ok).toBe(true);
    expect(register).not.toHaveBeenCalled();
    windowRef.fire('load');
    expect(register).toHaveBeenCalledWith('/sw.js');
  });

  it('swallows registration errors', async () => {
    const register = vi.fn().mockRejectedValue(new Error('blocked'));
    const windowRef = fakeWindow();
    registerServiceWorker({
      enabled: true,
      navigatorRef: { serviceWorker: { register } },
      windowRef,
    });
    windowRef.fire('load');
    await expect(register.mock.results[0].value).rejects.toThrow('blocked');
  });
});
