/*
 * @jest-environment node
 */

type WebCapabilitiesModule = typeof import('./index');

/**
 * Loads the package entry point in isolation, without browser globals.
 *
 * @returns The package exports.
 */
const loadModule = (): WebCapabilitiesModule => {
  let module: WebCapabilitiesModule | undefined;

  jest.isolateModules(() => {
    module = jest.requireActual<WebCapabilitiesModule>('./index');
  });

  if (!module) {
    throw new Error('Failed to load the package entry point');
  }

  return module;
};

describe('Node environment', () => {
  beforeAll(() => {
    // Node 21+ defines a global navigator, so remove it to match environments without one.
    Object.defineProperty(globalThis, 'navigator', {
      configurable: true,
      value: undefined,
    });
  });

  it('should run without browser globals', () => {
    expect.hasAssertions();

    expect(typeof window).toBe('undefined');
    expect(typeof document).toBe('undefined');
  });

  it('should import the package without throwing', () => {
    expect.hasAssertions();

    expect(() => loadModule()).not.toThrow();
  });

  it('should return empty browser details and negative browser checks', () => {
    expect.hasAssertions();

    const { BrowserInfo } = loadModule();

    expect(BrowserInfo.getBrowserDetails()).toStrictEqual({});
    expect(BrowserInfo.getOSDetails()).toStrictEqual({});
    expect(BrowserInfo.getPlatformDetails()).toStrictEqual({});
    expect(BrowserInfo.getEngineDetails()).toStrictEqual({});
    expect(BrowserInfo.isChrome()).toBe(false);
    expect(BrowserInfo.isWindows()).toBe(false);
    expect(BrowserInfo.isVersionGreaterThanOrEqualTo('1')).toBe(false);
    expect(BrowserInfo.isSubVersionOf('1')).toBe(false);
  });

  it('should report system information as unavailable', () => {
    expect.hasAssertions();

    const { CpuInfo, SystemInfo } = loadModule();
    const callback = jest.fn();

    SystemInfo.onCpuPressureChange(callback);

    expect(SystemInfo.isPressureObserverSupported()).toBe(false);
    expect(SystemInfo.getCpuPressure()).toBeUndefined();
    expect(SystemInfo.getNumLogicalCores()).toBeUndefined();
    expect(CpuInfo.getNumLogicalCores()).toBeUndefined();
    expect(callback).not.toHaveBeenCalled();
  });

  it('should return unknown for capabilities based on CPU cores', () => {
    expect.hasAssertions();

    const { CapabilityState, WebCapabilities } = loadModule();

    expect(WebCapabilities.isCapableOfReceiving1080pVideo()).toBe(CapabilityState.UNKNOWN);
    expect(WebCapabilities.isCapableOfSending1080pVideo()).toBe(CapabilityState.UNKNOWN);
  });

  it('should return not capable for capabilities based on missing browser APIs', () => {
    expect.hasAssertions();

    const { CapabilityState, WebCapabilities } = loadModule();

    expect(WebCapabilities.isCapableOfReceivingVideoCodec('video/H264')).toBe(
      CapabilityState.NOT_CAPABLE
    );
    expect(WebCapabilities.supportsEncodedStreamTransforms()).toBe(CapabilityState.NOT_CAPABLE);
    expect(WebCapabilities.supportsSFrameTransform()).toBe(CapabilityState.NOT_CAPABLE);
    expect(WebCapabilities.supportsEncodingCodec()).toBe(CapabilityState.NOT_CAPABLE);
    expect(WebCapabilities.supportsScaleResolutionDownTo()).toBe(CapabilityState.NOT_CAPABLE);
    expect(WebCapabilities.supportsRTCPeerConnection()).toBe(CapabilityState.NOT_CAPABLE);
  });
});
