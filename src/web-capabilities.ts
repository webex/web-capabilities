import { BrowserInfo } from './browser-info';
import { CpuInfo } from './cpu-info';

/**
 * Used by the {@link WebCapabilities} class to mark features as "not capable", "capable", or
 * "unknown". A feature marked as "unknown" means that there is not enough information to determine
 * whether the machine is currently capable of that feature.
 */
export enum CapabilityState {
  NOT_CAPABLE = 'not capable',
  CAPABLE = 'capable',
  UNKNOWN = 'unknown',
}

/**
 * A class that checks whether the machine is capable of certain features based on the available
 * information.
 */
export class WebCapabilities {
  /**
   * Checks whether the machine is capable of background noise removal.
   *
   * @returns A {@link CapabilityState}.
   */
  static isCapableOfBackgroundNoiseRemoval(): CapabilityState {
    // Background noise removal runs as a WebAssembly module, so it cannot work at all when the
    // runtime is hard-disabled (such as Chromium jitless mode).
    if (WebCapabilities.supportsWasm() === CapabilityState.NOT_CAPABLE) {
      return CapabilityState.NOT_CAPABLE;
    }
    const numCores = CpuInfo.getNumLogicalCores();
    if (numCores === undefined) {
      return CapabilityState.UNKNOWN;
    }
    if (numCores < 2) {
      return CapabilityState.NOT_CAPABLE;
    }
    return CapabilityState.CAPABLE;
  }

  /**
   * Checks whether the machine is capable of virtual background.
   *
   * @returns A {@link CapabilityState}.
   */
  static isCapableOfVirtualBackground(): CapabilityState {
    // Virtual background runs as a WebAssembly module, so it cannot work at all when the runtime
    // is hard-disabled (such as Chromium jitless mode).
    if (WebCapabilities.supportsWasm() === CapabilityState.NOT_CAPABLE) {
      return CapabilityState.NOT_CAPABLE;
    }
    const numCores = CpuInfo.getNumLogicalCores();
    if (numCores === undefined) {
      return CapabilityState.UNKNOWN;
    }
    if (numCores < 2) {
      return CapabilityState.NOT_CAPABLE;
    }
    return CapabilityState.CAPABLE;
  }

  /**
   * Checks whether the machine is capable of receiving 1080p video.
   *
   * @returns A {@link CapabilityState}.
   */
  static isCapableOfReceiving1080pVideo(): CapabilityState {
    const numCores = CpuInfo.getNumLogicalCores();
    if (numCores === undefined) {
      return CapabilityState.UNKNOWN;
    }
    if (numCores < 2) {
      return CapabilityState.NOT_CAPABLE;
    }
    return CapabilityState.CAPABLE;
  }

  /**
   * Checks whether the machine is capable of sending 1080p video.
   *
   * @returns A {@link CapabilityState}.
   */
  static isCapableOfSending1080pVideo(): CapabilityState {
    const numCores = CpuInfo.getNumLogicalCores();
    if (numCores === undefined) {
      return CapabilityState.UNKNOWN;
    }
    if (numCores < 8) {
      return CapabilityState.NOT_CAPABLE;
    }
    return CapabilityState.CAPABLE;
  }

  /**
   * Checks whether the browser is capable of receiving a specific video codec.
   *
   * @param mimeType - The MIME type of the codec to check.
   * @returns A {@link CapabilityState}.
   */
  static isCapableOfReceivingVideoCodec(
    mimeType: RTCRtpCodecCapability['mimeType']
  ): CapabilityState {
    if (typeof RTCRtpReceiver === 'undefined') {
      return CapabilityState.NOT_CAPABLE;
    }
    const codecs = RTCRtpReceiver.getCapabilities('video')?.codecs || [];
    return codecs.some((codec) => codec.mimeType === mimeType)
      ? CapabilityState.CAPABLE
      : CapabilityState.NOT_CAPABLE;
  }

  /**
   * Checks whether the browser supports encoded stream transforms.
   *
   * @returns A {@link CapabilityState}.
   */
  static supportsEncodedStreamTransforms(): CapabilityState {
    if (typeof window === 'undefined') {
      return CapabilityState.NOT_CAPABLE;
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return (window as any).RTCRtpScriptTransform && WebCapabilities.supportsTransformAttribute()
      ? CapabilityState.CAPABLE
      : CapabilityState.NOT_CAPABLE;
  }

  /**
   * Checks whether the browser supports the SFrame transforms, RTCRtpSFrameEncryptor and
   * RTCRtpSFrameDecryptor, which encrypt and decrypt media without a script transform.
   *
   * @see https://w3c.github.io/webrtc-encoded-transform/#sframe
   * @returns A {@link CapabilityState}.
   */
  static supportsSFrameTransform(): CapabilityState {
    if (typeof window === 'undefined') {
      return CapabilityState.NOT_CAPABLE;
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { RTCRtpSFrameEncryptor, RTCRtpSFrameDecryptor } = window as any;

    return typeof RTCRtpSFrameEncryptor === 'function' &&
      typeof RTCRtpSFrameDecryptor === 'function' &&
      WebCapabilities.supportsTransformAttribute()
      ? CapabilityState.CAPABLE
      : CapabilityState.NOT_CAPABLE;
  }

  /**
   * Checks whether senders and receivers have the transform attribute, which both script and
   * SFrame transforms are attached through.
   *
   * @returns True if both RTCRtpSender and RTCRtpReceiver have the transform attribute.
   */
  private static supportsTransformAttribute(): boolean {
    return Boolean(
      typeof window !== 'undefined' &&
        window.RTCRtpSender &&
        'transform' in RTCRtpSender.prototype &&
        window.RTCRtpReceiver &&
        'transform' in RTCRtpReceiver.prototype
    );
  }

  /**
   * Checks whether the browser supports the WebAssembly runtime, which some environments
   * hard-disable (such as Chromium jitless mode).
   *
   * @returns A {@link CapabilityState}.
   */
  static supportsWasm(): CapabilityState {
    return typeof WebAssembly === 'object' && typeof WebAssembly.validate === 'function'
      ? CapabilityState.CAPABLE
      : CapabilityState.NOT_CAPABLE;
  }

  /**
   * Checks whether the browser supports Web Workers, which run scripts on a
   * background thread separate from the main UI thread.
   *
   * @returns A {@link CapabilityState}.
   */
  static supportsWorker(): CapabilityState {
    return typeof Worker === 'function' ? CapabilityState.CAPABLE : CapabilityState.NOT_CAPABLE;
  }

  /**
   * Checks whether the browser supports RTCPeerConnection. This is needed,
   * because some users install browser extensions that remove RTCPeerConnection.
   *
   * @returns A {@link CapabilityState}.
   */
  static supportsRTCPeerConnection(): CapabilityState {
    return typeof RTCPeerConnection === 'function'
      ? CapabilityState.CAPABLE
      : CapabilityState.NOT_CAPABLE;
  }

  /**
   * Checks whether the browser supports encoding.codec.
   * We check browser support since encoding.codec doesn't exist in the encoding object unless it is set.
   * Supported browsers: Chrome >= 140, Edge >= 140, Firefox >= 145.
   *
   * @returns A {@link CapabilityState}.
   */
  static supportsEncodingCodec(): CapabilityState {
    return ((BrowserInfo.isChrome() || BrowserInfo.isEdge()) &&
      BrowserInfo.isVersionGreaterThanOrEqualTo('140')) ||
      (BrowserInfo.isFirefox() && BrowserInfo.isVersionGreaterThanOrEqualTo('145'))
      ? CapabilityState.CAPABLE
      : CapabilityState.NOT_CAPABLE;
  }

  /**
   * Checks whether the browser supports RTCRtpEncodingParameters.scaleResolutionDownTo.
   *
   * @returns A {@link CapabilityState}.
   */
  static supportsScaleResolutionDownTo(): CapabilityState {
    return (BrowserInfo.isChrome() || BrowserInfo.isEdge()) &&
      BrowserInfo.isVersionGreaterThanOrEqualTo('131')
      ? CapabilityState.CAPABLE
      : CapabilityState.NOT_CAPABLE;
  }
}
