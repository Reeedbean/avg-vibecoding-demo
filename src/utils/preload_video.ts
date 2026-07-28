export interface PreloadVideoTaskResult {
  url: string;
  success: boolean;
  duration: number;
  error?: Error;
}

export interface PreloadVideosOptions {
  concurrency?: number;
  timeoutMs?: number;
  preload?: HTMLMediaElement['preload'];
  crossOrigin?: '' | 'anonymous' | 'use-credentials';
  onProgress?: (
    result: PreloadVideoTaskResult,
    summary: {
      total: number;
      loaded: number;
      failed: number;
    },
  ) => void;
}

export interface PreloadVideosResult {
  total: number;
  loaded: number;
  failed: number;
  results: PreloadVideoTaskResult[];
}

const DEFAULT_TIMEOUT_MS = 15000;
const DEFAULT_CONCURRENCY = 2;

const createBrowserUnavailableError = () =>
  new Error('preloadVideos can only run in browser environment');

const createTimeoutError = (url: string, timeoutMs: number) =>
  new Error(`Preload video timeout after ${timeoutMs}ms: ${url}`);

const normalizeError = (error: unknown, fallbackMessage: string) => {
  if (error instanceof Error) {
    return error;
  }

  return new Error(fallbackMessage);
};

const releaseVideo = (video: HTMLVideoElement) => {
  video.pause();
  video.removeAttribute('src');
  video.load();
};

export const preloadVideo = (
  url: string,
  {
    timeoutMs = DEFAULT_TIMEOUT_MS,
    preload = 'auto',
    crossOrigin,
  }: Pick<PreloadVideosOptions, 'timeoutMs' | 'preload' | 'crossOrigin'> = {},
): Promise<PreloadVideoTaskResult> => {
  const startTime = Date.now();

  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return Promise.resolve({
      url,
      success: false,
      duration: 0,
      error: createBrowserUnavailableError(),
    });
  }

  return new Promise(resolve => {
    const video = document.createElement('video');
    let settled = false;

    const finish = (success: boolean, error?: Error) => {
      if (settled) {
        return;
      }

      settled = true;
      window.clearTimeout(timeoutId);
      video.removeEventListener('loadeddata', handleLoaded);
      video.removeEventListener('canplaythrough', handleLoaded);
      video.removeEventListener('error', handleError);

      releaseVideo(video);

      resolve({
        url,
        success,
        duration: Date.now() - startTime,
        error,
      });
    };

    const handleLoaded = () => finish(true);

    const handleError = () =>
      finish(false, new Error(`Failed to preload video: ${url}`));

    const timeoutId = window.setTimeout(() => {
      finish(false, createTimeoutError(url, timeoutMs));
    }, timeoutMs);

    video.preload = preload;
    video.muted = true;
    video.setAttribute('muted', 'true');
    video.setAttribute('playsinline', 'true');
    video.setAttribute('webkit-playsinline', 'true');

    if (crossOrigin !== undefined) {
      video.crossOrigin = crossOrigin;
    }

    // Listen for the earliest playable signal to warm the browser cache.
    video.addEventListener('loadeddata', handleLoaded, { once: true });
    video.addEventListener('canplaythrough', handleLoaded, { once: true });
    video.addEventListener('error', handleError, { once: true });

    video.src = url;
    video.load();
  });
};

export const preloadVideos = async (
  urls: string[],
  options: PreloadVideosOptions = {},
): Promise<PreloadVideosResult> => {
  const uniqueUrls = Array.from(
    new Set(urls.map(url => url.trim()).filter(Boolean)),
  );

  const {
    concurrency = DEFAULT_CONCURRENCY,
    timeoutMs = DEFAULT_TIMEOUT_MS,
    preload = 'auto',
    crossOrigin,
    onProgress,
  } = options;

  const results: PreloadVideoTaskResult[] = new Array(uniqueUrls.length);
  let nextIndex = 0;
  let loaded = 0;
  let failed = 0;

  const workerCount = Math.min(
    uniqueUrls.length,
    Math.max(1, Math.floor(concurrency)),
  );

  const runWorker = async () => {
    while (nextIndex < uniqueUrls.length) {
      const currentIndex = nextIndex;
      nextIndex += 1;

      const result = await preloadVideo(uniqueUrls[currentIndex], {
        timeoutMs,
        preload,
        crossOrigin,
      }).catch(error => ({
        url: uniqueUrls[currentIndex],
        success: false,
        duration: 0,
        error: normalizeError(error, 'Unknown preload error'),
      }));

      results[currentIndex] = result;

      if (result.success) {
        loaded += 1;
      } else {
        failed += 1;
      }

      onProgress?.(result, {
        total: uniqueUrls.length,
        loaded,
        failed,
      });
    }
  };

  await Promise.all(Array.from({ length: workerCount }, () => runWorker()));

  return {
    total: uniqueUrls.length,
    loaded,
    failed,
    results,
  };
};

export default preloadVideos;
