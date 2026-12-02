import { BrowserInfo } from './browser-info';
import { CpuInfo } from './cpu-info';
import { CapabilityState, WebCapabilities } from './web-capabilities';

/**
 * Mock the CPU information of the machine.
 *
 * @param cpuInfo - The {@link CpuInfo} to mock.
 */

describe('WebCapabilities', () => {
  it('should get correct capabilities for a machine with unknown CPU information', () => {
    expect.assertions(4);
    jest.spyOn(CpuInfo, 'getNumLogicalCores').mockImplementation();
    expect(WebCapabilities.isCapableOfBackgroundNoiseRemoval()).toBe(CapabilityState.UNKNOWN);
    expect(WebCapabilities.isCapableOfVirtualBackground()).toBe(CapabilityState.UNKNOWN);
    expect(WebCapabilities.isCapableOfReceiving1080pVideo()).toBe(CapabilityState.UNKNOWN);
    expect(WebCapabilities.isCapableOfSending1080pVideo()).toBe(CapabilityState.UNKNOWN);
  });
  it('should get correct capabilities for a 1-core machine', () => {
    expect.assertions(4);
    jest.spyOn(CpuInfo, 'getNumLogicalCores').mockReturnValue(1);
    expect(WebCapabilities.isCapableOfBackgroundNoiseRemoval()).toBe(CapabilityState.NOT_CAPABLE);
    expect(WebCapabilities.isCapableOfVirtualBackground()).toBe(CapabilityState.NOT_CAPABLE);
    expect(WebCapabilities.isCapableOfReceiving1080pVideo()).toBe(CapabilityState.NOT_CAPABLE);
    expect(WebCapabilities.isCapableOfSending1080pVideo()).toBe(CapabilityState.NOT_CAPABLE);
  });
  it('should get correct capabilities for a 2-core machine', () => {
    expect.assertions(4);
    jest.spyOn(CpuInfo, 'getNumLogicalCores').mockReturnValue(2);
    expect(WebCapabilities.isCapableOfBackgroundNoiseRemoval()).toBe(CapabilityState.CAPABLE);
    expect(WebCapabilities.isCapableOfVirtualBackground()).toBe(CapabilityState.CAPABLE);
    expect(WebCapabilities.isCapableOfReceiving1080pVideo()).toBe(CapabilityState.CAPABLE);
    expect(WebCapabilities.isCapableOfSending1080pVideo()).toBe(CapabilityState.NOT_CAPABLE);
  });
  it('should get correct capabilities for a 8-core machine', () => {
    expect.assertions(4);
    jest.spyOn(CpuInfo, 'getNumLogicalCores').mockReturnValue(8);
    expect(WebCapabilities.isCapableOfBackgroundNoiseRemoval()).toBe(CapabilityState.CAPABLE);
    expect(WebCapabilities.isCapableOfVirtualBackground()).toBe(CapabilityState.CAPABLE);
    expect(WebCapabilities.isCapableOfReceiving1080pVideo()).toBe(CapabilityState.CAPABLE);
    expect(WebCapabilities.isCapableOfSending1080pVideo()).toBe(CapabilityState.CAPABLE);
  });
  it('should return NOT_CAPABLE for background noise removal when WebAssembly is hard-disabled', () => {
    expect.assertions(1);
    const originalWebAssembly = globalThis.WebAssembly;
    jest.spyOn(CpuInfo, 'getNumLogicalCores').mockReturnValue(8);
    delete (globalThis as { WebAssembly?: typeof WebAssembly }).WebAssembly;

    expect(WebCapabilities.isCapableOfBackgroundNoiseRemoval()).toBe(CapabilityState.NOT_CAPABLE);

    (globalThis as { WebAssembly?: typeof WebAssembly }).WebAssembly = originalWebAssembly;
  });

  it('should return NOT_CAPABLE for virtual background when WebAssembly is hard-disabled', () => {
    expect.assertions(1);
    const originalWebAssembly = globalThis.WebAssembly;
    jest.spyOn(CpuInfo, 'getNumLogicalCores').mockReturnValue(8);
    delete (globalThis as { WebAssembly?: typeof WebAssembly }).WebAssembly;

    expect(WebCapabilities.isCapableOfVirtualBackground()).toBe(CapabilityState.NOT_CAPABLE);

    (globalThis as { WebAssembly?: typeof WebAssembly }).WebAssembly = originalWebAssembly;
  });

  describe('supportsEncodedStreamTransforms', () => {
    afterEach(() => {
      // Clean up window modifications
      delete (window as Window & { RTCRtpScriptTransform?: unknown }).RTCRtpScriptTransform;
      delete (window as Window & { RTCRtpSender?: unknown }).RTCRtpSender;
      delete (window as Window & { RTCRtpReceiver?: unknown }).RTCRtpReceiver;
    });

    /**
     * Helper function to setup window with WebRTC mocks.
     *
     * @param options - Configuration for mocking WebRTC objects.
     * @param options.hasRTCRtpScriptTransform - Whether RTCRtpScriptTransform exists.
     * @param options.hasRTCRtpSender - Whether RTCRtpSender exists.
     * @param options.hasSenderTransform - Whether RTCRtpSender.prototype has transform.
     * @param options.hasRTCRtpReceiver - Whether RTCRtpReceiver exists.
     * @param options.hasReceiverTransform - Whether RTCRtpReceiver.prototype has transform.
     */
    const setupWindow = ({
      hasRTCRtpScriptTransform,
      hasRTCRtpSender,
      hasSenderTransform,
      hasRTCRtpReceiver,
      hasReceiverTransform,
    }: {
      hasRTCRtpScriptTransform: boolean;
      hasRTCRtpSender: boolean;
      hasSenderTransform: boolean;
      hasRTCRtpReceiver: boolean;
      hasReceiverTransform: boolean;
    }) => {
      if (hasRTCRtpScriptTransform) {
        /**
         * Mock RTCRtpScriptTransform constructor for testing.
         */
        // eslint-disable-next-line @typescript-eslint/no-empty-function
        const MockRTCRtpScriptTransform = function MockRTCRtpScriptTransform() {};
        Object.defineProperty(window, 'RTCRtpScriptTransform', {
          writable: true,
          configurable: true,
          value: MockRTCRtpScriptTransform,
        });
      } else {
        delete (window as Window & { RTCRtpScriptTransform?: unknown }).RTCRtpScriptTransform;
      }

      if (hasRTCRtpSender) {
        /**
         * Mock RTCRtpSender constructor for testing.
         */
        // eslint-disable-next-line @typescript-eslint/no-empty-function
        const MockRTCRtpSender = function MockRTCRtpSender() {};
        MockRTCRtpSender.prototype = hasSenderTransform ? { transform: {} } : {};
        Object.defineProperty(window, 'RTCRtpSender', {
          writable: true,
          configurable: true,
          value: MockRTCRtpSender,
        });
      } else {
        delete (window as Window & { RTCRtpSender?: unknown }).RTCRtpSender;
      }

      if (hasRTCRtpReceiver) {
        /**
         * Mock RTCRtpReceiver constructor for testing.
         */
        // eslint-disable-next-line @typescript-eslint/no-empty-function
        const MockRTCRtpReceiver = function MockRTCRtpReceiver() {};
        MockRTCRtpReceiver.prototype = hasReceiverTransform ? { transform: {} } : {};
        Object.defineProperty(window, 'RTCRtpReceiver', {
          writable: true,
          configurable: true,
          value: MockRTCRtpReceiver,
        });
      } else {
        delete (window as Window & { RTCRtpReceiver?: unknown }).RTCRtpReceiver;
      }
    };

    it.each`
      hasRTCRtpScriptTransform | hasRTCRtpSender | hasSenderTransform | hasRTCRtpReceiver | hasReceiverTransform | expected                       | description
      ${true}                  | ${true}         | ${true}            | ${true}           | ${true}              | ${CapabilityState.CAPABLE}     | ${'all required features are present'}
      ${false}                 | ${true}         | ${true}            | ${true}           | ${true}              | ${CapabilityState.NOT_CAPABLE} | ${'RTCRtpScriptTransform is missing'}
      ${true}                  | ${false}        | ${false}           | ${true}           | ${true}              | ${CapabilityState.NOT_CAPABLE} | ${'RTCRtpSender is missing'}
      ${true}                  | ${true}         | ${false}           | ${true}           | ${true}              | ${CapabilityState.NOT_CAPABLE} | ${'RTCRtpSender.prototype.transform is missing'}
      ${true}                  | ${true}         | ${true}            | ${false}          | ${false}             | ${CapabilityState.NOT_CAPABLE} | ${'RTCRtpReceiver is missing'}
      ${true}                  | ${true}         | ${true}            | ${true}           | ${false}             | ${CapabilityState.NOT_CAPABLE} | ${'RTCRtpReceiver.prototype.transform is missing'}
      ${true}                  | ${false}        | ${false}           | ${false}          | ${false}             | ${CapabilityState.NOT_CAPABLE} | ${'both RTCRtpSender and RTCRtpReceiver are missing'}
      ${false}                 | ${false}        | ${false}           | ${false}          | ${false}             | ${CapabilityState.NOT_CAPABLE} | ${'all features are missing'}
    `(
      'should return $expected when $description',
      ({
        hasRTCRtpScriptTransform,
        hasRTCRtpSender,
        hasSenderTransform,
        hasRTCRtpReceiver,
        hasReceiverTransform,
        expected,
      }) => {
        expect.assertions(1);
        setupWindow({
          hasRTCRtpScriptTransform,
          hasRTCRtpSender,
          hasSenderTransform,
          hasRTCRtpReceiver,
          hasReceiverTransform,
        });
        expect(WebCapabilities.supportsEncodedStreamTransforms()).toBe(expected);
      }
    );
  });

  describe('supportsSFrameTransform', () => {
    const globalNames = [
      'RTCRtpSFrameEncryptor',
      'RTCRtpSFrameDecryptor',
      'RTCRtpSender',
      'RTCRtpReceiver',
    ];

    afterEach(() => {
      globalNames.forEach((name) => {
        delete (window as unknown as Record<string, unknown>)[name];
      });
    });

    /**
     * Defines a mock constructor on the window.
     *
     * @param name - The name of the global.
     * @param prototype - The prototype of the mock constructor.
     */
    const defineConstructor = (name: string, prototype: object = {}) => {
      /**
       * Mock constructor for testing.
       */
      // eslint-disable-next-line @typescript-eslint/no-empty-function
      const MockConstructor = function MockConstructor() {};
      MockConstructor.prototype = prototype;
      Object.defineProperty(window, name, {
        writable: true,
        configurable: true,
        value: MockConstructor,
      });
    };

    /**
     * Sets up the window with the SFrame and transform globals.
     *
     * @param options - Which globals exist.
     * @param options.hasEncryptor - Whether RTCRtpSFrameEncryptor exists.
     * @param options.hasDecryptor - Whether RTCRtpSFrameDecryptor exists.
     * @param options.hasSenderTransform - Whether RTCRtpSender.prototype has transform.
     * @param options.hasReceiverTransform - Whether RTCRtpReceiver.prototype has transform.
     */
    const setupWindow = ({
      hasEncryptor,
      hasDecryptor,
      hasSenderTransform,
      hasReceiverTransform,
    }: {
      hasEncryptor: boolean;
      hasDecryptor: boolean;
      hasSenderTransform: boolean;
      hasReceiverTransform: boolean;
    }) => {
      if (hasEncryptor) {
        defineConstructor('RTCRtpSFrameEncryptor');
      }

      if (hasDecryptor) {
        defineConstructor('RTCRtpSFrameDecryptor');
      }

      defineConstructor('RTCRtpSender', hasSenderTransform ? { transform: null } : {});
      defineConstructor('RTCRtpReceiver', hasReceiverTransform ? { transform: null } : {});
    };

    it.each`
      hasEncryptor | hasDecryptor | hasSenderTransform | hasReceiverTransform | expected                       | description
      ${true}      | ${true}      | ${true}            | ${true}              | ${CapabilityState.CAPABLE}     | ${'all required features are present'}
      ${false}     | ${true}      | ${true}            | ${true}              | ${CapabilityState.NOT_CAPABLE} | ${'RTCRtpSFrameEncryptor is missing'}
      ${true}      | ${false}     | ${true}            | ${true}              | ${CapabilityState.NOT_CAPABLE} | ${'RTCRtpSFrameDecryptor is missing'}
      ${true}      | ${true}      | ${false}           | ${true}              | ${CapabilityState.NOT_CAPABLE} | ${'RTCRtpSender.prototype.transform is missing'}
      ${true}      | ${true}      | ${true}            | ${false}             | ${CapabilityState.NOT_CAPABLE} | ${'RTCRtpReceiver.prototype.transform is missing'}
      ${false}     | ${false}     | ${false}           | ${false}             | ${CapabilityState.NOT_CAPABLE} | ${'all features are missing'}
    `(
      'should return $expected when $description',
      ({ hasEncryptor, hasDecryptor, hasSenderTransform, hasReceiverTransform, expected }) => {
        expect.assertions(1);

        setupWindow({ hasEncryptor, hasDecryptor, hasSenderTransform, hasReceiverTransform });

        expect(WebCapabilities.supportsSFrameTransform()).toBe(expected);
      }
    );

    it('should return NOT_CAPABLE when RTCRtpSender and RTCRtpReceiver are missing', () => {
      expect.assertions(1);

      defineConstructor('RTCRtpSFrameEncryptor');
      defineConstructor('RTCRtpSFrameDecryptor');

      expect(WebCapabilities.supportsSFrameTransform()).toBe(CapabilityState.NOT_CAPABLE);
    });

    it('should not require RTCRtpScriptTransform', () => {
      expect.assertions(2);

      setupWindow({
        hasEncryptor: true,
        hasDecryptor: true,
        hasSenderTransform: true,
        hasReceiverTransform: true,
      });

      expect(WebCapabilities.supportsEncodedStreamTransforms()).toBe(CapabilityState.NOT_CAPABLE);
      expect(WebCapabilities.supportsSFrameTransform()).toBe(CapabilityState.CAPABLE);
    });
  });

  describe('isCapableOfReceivingVideoCodec', () => {
    afterEach(() => {
      // Clean up window modifications
      delete (window as Window & { RTCRtpReceiver?: unknown }).RTCRtpReceiver;
    });

    it('should return CAPABLE when the codec is supported', () => {
      expect.assertions(1);

      Object.defineProperty(window, 'RTCRtpReceiver', {
        writable: true,
        value: {
          getCapabilities: jest.fn().mockReturnValue({
            codecs: [{ mimeType: 'video/AV1' }],
          } as unknown as RTCRtpCapabilities),
        },
      });

      expect(WebCapabilities.isCapableOfReceivingVideoCodec('video/AV1')).toBe(
        CapabilityState.CAPABLE
      );
    });

    it('should return NOT_CAPABLE when the codec is not supported', () => {
      expect.assertions(1);

      Object.defineProperty(window, 'RTCRtpReceiver', {
        writable: true,
        value: {
          getCapabilities: jest.fn().mockReturnValue({
            codecs: [{ mimeType: 'video/H264' }],
          } as unknown as RTCRtpCapabilities),
        },
      });

      expect(WebCapabilities.isCapableOfReceivingVideoCodec('video/AV1')).toBe(
        CapabilityState.NOT_CAPABLE
      );
    });

    it('should return NOT_CAPABLE when getCapabilities returns undefined', () => {
      expect.assertions(1);

      Object.defineProperty(window, 'RTCRtpReceiver', {
        writable: true,
        value: {
          getCapabilities: jest.fn().mockReturnValue(undefined),
        },
      });

      expect(WebCapabilities.isCapableOfReceivingVideoCodec('video/AV1')).toBe(
        CapabilityState.NOT_CAPABLE
      );
    });
  });

  describe('supportsRTCPeerConnection', () => {
    afterEach(() => {
      // Clean up window modifications
      delete (window as Window & { RTCPeerConnection?: unknown }).RTCPeerConnection;
    });

    /**
     * Sets up the window object with or without RTCPeerConnection.
     * @param hasRTCPeerConnection - True when it should exist, false otherwise.
     */
    const setupWindow = (hasRTCPeerConnection: boolean) => {
      if (hasRTCPeerConnection) {
        /**
         * Mock RTCPeerConnection constructor for testing.
         */
        // eslint-disable-next-line @typescript-eslint/no-empty-function
        const MockRTCPeerConnection = function MockRTCPeerConnection() {};
        Object.defineProperty(window, 'RTCPeerConnection', {
          writable: true,
          configurable: true,
          value: MockRTCPeerConnection,
        });
      } else {
        delete (window as Window & { RTCPeerConnection?: unknown }).RTCPeerConnection;
      }
    };

    it('returns true when RTCPeerConnection is available', () => {
      expect.assertions(1);
      setupWindow(true);
      expect(WebCapabilities.supportsRTCPeerConnection()).toBe(CapabilityState.CAPABLE);
    });

    it('returns false when RTCPeerConnection is not available', () => {
      expect.assertions(1);
      setupWindow(false);

      expect(WebCapabilities.supportsRTCPeerConnection()).toBe(CapabilityState.NOT_CAPABLE);
    });
  });

  describe('supportsWasm', () => {
    const originalWebAssembly = globalThis.WebAssembly;

    afterEach(() => {
      // Restore the WebAssembly global mutated by individual cases.
      (globalThis as { WebAssembly?: typeof WebAssembly }).WebAssembly = originalWebAssembly;
    });

    it('should return CAPABLE when the WebAssembly runtime is available', () => {
      expect.assertions(1);
      expect(WebCapabilities.supportsWasm()).toBe(CapabilityState.CAPABLE);
    });

    it('should return NOT_CAPABLE when the WebAssembly runtime is hard-disabled', () => {
      expect.assertions(1);
      delete (globalThis as { WebAssembly?: typeof WebAssembly }).WebAssembly;

      expect(WebCapabilities.supportsWasm()).toBe(CapabilityState.NOT_CAPABLE);
    });
  });

  describe('supportsWorker', () => {
    const originalWorker = (globalThis as { Worker?: unknown }).Worker;

    /**
     * Minimal stand-in for the Worker constructor, which jsdom does not provide.
     */
    class MockWorker {}

    afterEach(() => {
      // Restore the Worker global mutated by individual cases.
      (globalThis as { Worker?: unknown }).Worker = originalWorker;
    });

    it('should return CAPABLE when Web Workers are available', () => {
      expect.assertions(1);
      (globalThis as { Worker?: unknown }).Worker = MockWorker;

      expect(WebCapabilities.supportsWorker()).toBe(CapabilityState.CAPABLE);
    });

    it('should return NOT_CAPABLE when Web Workers are not available', () => {
      expect.assertions(1);
      delete (globalThis as { Worker?: unknown }).Worker;

      expect(WebCapabilities.supportsWorker()).toBe(CapabilityState.NOT_CAPABLE);
    });
  });

  describe('supportsEncodingCodec', () => {
    let isChromeSpy: jest.SpyInstance;
    let isEdgeSpy: jest.SpyInstance;
    let isFirefoxSpy: jest.SpyInstance;
    let isSafariSpy: jest.SpyInstance;
    let isVersionGreaterThanOrEqualToSpy: jest.SpyInstance;

    /**
     * Helper function to mock browser information.
     *
     * @param options - Configuration for mocking browser info.
     * @param options.chrome - Whether to mock Chrome browser.
     * @param options.edge - Whether to mock Edge browser.
     * @param options.firefox - Whether to mock Firefox browser.
     * @param options.safari - Whether to mock Safari browser.
     * @param options.isSupportedVersion - Whether the version check should return true.
     */
    const mockBrowser = ({
      chrome = false,
      edge = false,
      firefox = false,
      safari = false,
      isSupportedVersion = false,
    }: {
      chrome?: boolean;
      edge?: boolean;
      firefox?: boolean;
      safari?: boolean;
      isSupportedVersion?: boolean;
    }) => {
      isChromeSpy.mockReturnValue(chrome);
      isEdgeSpy.mockReturnValue(edge);
      isFirefoxSpy.mockReturnValue(firefox);
      isSafariSpy.mockReturnValue(safari);
      isVersionGreaterThanOrEqualToSpy.mockReturnValue(isSupportedVersion);
    };

    beforeEach(() => {
      isChromeSpy = jest.spyOn(BrowserInfo, 'isChrome');
      isEdgeSpy = jest.spyOn(BrowserInfo, 'isEdge');
      isFirefoxSpy = jest.spyOn(BrowserInfo, 'isFirefox');
      isSafariSpy = jest.spyOn(BrowserInfo, 'isSafari');
      isVersionGreaterThanOrEqualToSpy = jest.spyOn(BrowserInfo, 'isVersionGreaterThanOrEqualTo');
    });

    afterEach(() => {
      jest.restoreAllMocks();
    });

    describe('chrome', () => {
      it('should return CAPABLE for version 140', () => {
        expect.hasAssertions();
        mockBrowser({ chrome: true, isSupportedVersion: true });

        expect(WebCapabilities.supportsEncodingCodec()).toBe(CapabilityState.CAPABLE);
        expect(BrowserInfo.isVersionGreaterThanOrEqualTo).toHaveBeenCalledWith('140');
      });

      it('should return CAPABLE for a higher version', () => {
        expect.hasAssertions();
        mockBrowser({ chrome: true, isSupportedVersion: true });

        expect(WebCapabilities.supportsEncodingCodec()).toBe(CapabilityState.CAPABLE);
      });

      it('should return NOT_CAPABLE for a lower version', () => {
        expect.hasAssertions();
        mockBrowser({ chrome: true, isSupportedVersion: false });

        expect(WebCapabilities.supportsEncodingCodec()).toBe(CapabilityState.NOT_CAPABLE);
      });
    });

    describe('edge', () => {
      it('should return CAPABLE for version 140', () => {
        expect.hasAssertions();
        mockBrowser({ edge: true, isSupportedVersion: true });

        expect(WebCapabilities.supportsEncodingCodec()).toBe(CapabilityState.CAPABLE);
        expect(BrowserInfo.isVersionGreaterThanOrEqualTo).toHaveBeenCalledWith('140');
      });

      it('should return CAPABLE for a higher version', () => {
        expect.hasAssertions();
        mockBrowser({ edge: true, isSupportedVersion: true });

        expect(WebCapabilities.supportsEncodingCodec()).toBe(CapabilityState.CAPABLE);
      });

      it('should return NOT_CAPABLE for a lower version', () => {
        expect.hasAssertions();
        mockBrowser({ edge: true, isSupportedVersion: false });

        expect(WebCapabilities.supportsEncodingCodec()).toBe(CapabilityState.NOT_CAPABLE);
      });
    });

    describe('firefox', () => {
      it('should return CAPABLE for version 145', () => {
        expect.hasAssertions();
        mockBrowser({ firefox: true, isSupportedVersion: true });

        expect(WebCapabilities.supportsEncodingCodec()).toBe(CapabilityState.CAPABLE);
        expect(BrowserInfo.isVersionGreaterThanOrEqualTo).toHaveBeenCalledWith('145');
      });

      it('should return CAPABLE for a higher version', () => {
        expect.hasAssertions();
        mockBrowser({ firefox: true, isSupportedVersion: true });

        expect(WebCapabilities.supportsEncodingCodec()).toBe(CapabilityState.CAPABLE);
      });

      it('should return NOT_CAPABLE for a lower version', () => {
        expect.hasAssertions();
        mockBrowser({ firefox: true, isSupportedVersion: false });

        expect(WebCapabilities.supportsEncodingCodec()).toBe(CapabilityState.NOT_CAPABLE);
      });
    });

    describe('safari', () => {
      it('should return NOT_CAPABLE for any version', () => {
        expect.hasAssertions();
        mockBrowser({ safari: true });

        expect(WebCapabilities.supportsEncodingCodec()).toBe(CapabilityState.NOT_CAPABLE);
      });

      it('should return NOT_CAPABLE for a higher version even with version check returning true', () => {
        expect.hasAssertions();
        mockBrowser({ safari: true, isSupportedVersion: true });

        expect(WebCapabilities.supportsEncodingCodec()).toBe(CapabilityState.NOT_CAPABLE);
      });

      it('should return NOT_CAPABLE for a lower version even with version check returning true', () => {
        expect.hasAssertions();
        mockBrowser({ safari: true, isSupportedVersion: false });

        expect(WebCapabilities.supportsEncodingCodec()).toBe(CapabilityState.NOT_CAPABLE);
      });
    });

    describe('unknown browsers', () => {
      it('should return NOT_CAPABLE', () => {
        expect.hasAssertions();
        mockBrowser({});

        expect(WebCapabilities.supportsEncodingCodec()).toBe(CapabilityState.NOT_CAPABLE);
      });

      it('should return NOT_CAPABLE even with a higher version check returning true', () => {
        expect.hasAssertions();
        mockBrowser({ isSupportedVersion: true });

        expect(WebCapabilities.supportsEncodingCodec()).toBe(CapabilityState.NOT_CAPABLE);
      });

      it('should return NOT_CAPABLE even with a lower version check returning true', () => {
        expect.hasAssertions();
        mockBrowser({ isSupportedVersion: false });

        expect(WebCapabilities.supportsEncodingCodec()).toBe(CapabilityState.NOT_CAPABLE);
      });
    });
  });
});
