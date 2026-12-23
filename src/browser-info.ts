import Bowser from 'bowser';

/**
 * Used by the {@link BrowserInfo} class to check the name of the browser.
 */
export enum BrowserName {
  CHROME = 'Chrome',
  FIREFOX = 'Firefox',
  EDGE = 'Microsoft Edge',
  SAFARI = 'Safari',
}

/**
 * Used by the {@link BrowserInfo} class to check the name of the OS.
 */
export enum OSName {
  WINDOWS = 'Windows',
  MAC = 'macOS',
  LINUX = 'Linux',
}

/**
 * A class that retrieves and checks certain information about the browser.
 *
 * Outside a browser (for example when imported in Node), details are empty and checks return false.
 */
export class BrowserInfo {
  private static browser?: Bowser.Parser.Parser;

  /**
   * Gets the user agent parser, creating it on first use so that importing this module does not
   * require browser globals.
   *
   * @returns The parser, or undefined when no user agent is available.
   */
  private static getParser(): Bowser.Parser.Parser | undefined {
    if (!this.browser && typeof navigator !== 'undefined' && navigator.userAgent) {
      this.browser = Bowser.getParser(navigator.userAgent);
    }
    return this.browser;
  }

  /**
   * Checks the current browser version against a bowser version condition.
   *
   * @param condition - Version condition, such as `>=118`.
   * @returns True if the condition is satisfied, false otherwise.
   */
  private static satisfiesVersion(condition: string): boolean {
    const parser = this.getParser();
    if (!parser) {
      return false;
    }
    return parser.satisfies({ [parser.getBrowserName()]: condition }) === true;
  }

  /**
   * Get details about the browser, including name and version.
   *
   * @returns Browser details.
   */
  static getBrowserDetails(): Bowser.Parser.BrowserDetails {
    return this.getParser()?.getBrowser() ?? {};
  }

  /**
   * Get details about the OS, including name, version, and version name.
   *
   * @returns OS details.
   */
  static getOSDetails(): Bowser.Parser.OSDetails {
    return this.getParser()?.getOS() ?? {};
  }

  /**
   * Get details about the platform, including type, vendor, and model.
   *
   * @returns Platform details.
   */
  static getPlatformDetails(): Bowser.Parser.PlatformDetails {
    return this.getParser()?.getPlatform() ?? {};
  }

  /**
   * Get details about the engine, including name and version.
   *
   * @returns Engine details.
   */
  static getEngineDetails(): Bowser.Parser.EngineDetails {
    return this.getParser()?.getEngine() ?? {};
  }

  /**
   * Check if current browser is Chrome.
   *
   * @returns True if Chrome, false otherwise.
   */
  static isChrome(): boolean {
    return this.getParser()?.getBrowserName() === BrowserName.CHROME;
  }

  /**
   * Check if current browser is Firefox.
   *
   * @returns True if Firefox, false otherwise.
   */
  static isFirefox(): boolean {
    return this.getParser()?.getBrowserName() === BrowserName.FIREFOX;
  }

  /**
   * Check if current browser is Edge.
   *
   * @returns True if Edge, false otherwise.
   */
  static isEdge(): boolean {
    return this.getParser()?.getBrowserName() === BrowserName.EDGE;
  }

  /**
   * Check if current browser is Safari.
   *
   * @returns True if Safari, false otherwise.
   */
  static isSafari(): boolean {
    return this.getParser()?.getBrowserName() === BrowserName.SAFARI;
  }

  /**
   * Check if current OS is Windows.
   *
   * @returns True if Windows, false otherwise.
   */
  static isWindows(): boolean {
    return this.getParser()?.getOSName() === OSName.WINDOWS;
  }

  /**
   * Check if current OS is Mac.
   *
   * @returns True if Mac, false otherwise.
   */
  static isMac(): boolean {
    return this.getParser()?.getOSName() === OSName.MAC;
  }

  /**
   * Check if current OS is Linux.
   *
   * @returns True if Linux, false otherwise.
   */
  static isLinux(): boolean {
    return this.getParser()?.getOSName() === OSName.LINUX;
  }

  /**
   * Check if current browser version is greater than the given version.
   *
   * @param version - The version to compare with the current browser version.
   * @returns True if greater than, false otherwise.
   */
  static isVersionGreaterThan(version: string): boolean {
    return this.satisfiesVersion(`>${version}`);
  }

  /**
   * Check if current browser version is greater than or equal to the given version.
   *
   * @param version - The version to compare with the current browser version.
   * @returns True if greater than or equal to, false otherwise.
   */
  static isVersionGreaterThanOrEqualTo(version: string): boolean {
    return this.satisfiesVersion(`>=${version}`);
  }

  /**
   * Check if current browser version is less than the given version.
   *
   * @param version - The version to compare with the current browser version.
   * @returns True if less than, false otherwise.
   */
  static isVersionLessThan(version: string): boolean {
    return this.satisfiesVersion(`<${version}`);
  }

  /**
   * Check if current browser version is less than or equal to the given version.
   *
   * @param version - The version to compare with the current browser version.
   * @returns True if less than or equal to, false otherwise.
   */
  static isVersionLessThanOrEqualTo(version: string): boolean {
    return this.satisfiesVersion(`<=${version}`);
  }

  /**
   * Check if current browser version is a sub-version of the given version.
   *
   * @param version - The version to compare with the current browser version.
   * @returns True if is sub-version of, false otherwise.
   */
  static isSubVersionOf(version: string): boolean {
    return this.satisfiesVersion(`~${version}`);
  }
}
