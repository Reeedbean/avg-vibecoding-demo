import React, {
  type FC,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import './index.scss';

import { IndexHeader } from 'src/pages/index/components/header';
import {
  playUnityAvatarPhase,
  playUnityBlowComplete,
  playUnityHeadTouchReaction,
  resetUnityAvatar,
} from 'src/pages/index/unityAvatarController';

import {
  type CommonLogParams,
  reportAvatarLiveH5Duration,
  reportAvatarLiveH5Show,
  reportAvatarLiveH5View,
  reportMainAreaButtonClick,
  reportMainAreaButtonsShow,
  startAvatarLiveH5TenSecondsDurationReport,
  teaInitCommonLogParams,
} from 'src/utils/tea';
import { getRequestIdFromQueryParams, getUrlSearchParams } from 'src/utils/url';

type ScenePhase =
  | 'idle'
  | 'intro'
  | 'pickCake'
  | 'cakeShot'
  | 'candleCloseup'
  | 'blowReady'
  | 'candleOut'
  | 'celebrate';

const getAudioContextCtor = () => {
  const win = window as typeof window & {
    webkitAudioContext?: typeof AudioContext;
  };

  return window.AudioContext || win.webkitAudioContext;
};

const App: FC = () => {
  const queryParams = getUrlSearchParams();
  const shouldShowHeader = !(
    queryParams?.show_header === '0' || queryParams?.show_header === 'false'
  );
  const [phase, setPhase] = useState<ScenePhase>('idle');
  const [blowProgress, setBlowProgress] = useState(0);
  const [isSimulatingBlow, setIsSimulatingBlow] = useState(false);
  const [headReaction, setHeadReaction] = useState('');
  const [isHeadReacting, setIsHeadReacting] = useState(false);

  const phaseTimersRef = useRef<number[]>([]);
  const celebrateTimerRef = useRef<number>();
  const headReactionTimerRef = useRef<number>();
  const micRafRef = useRef<number>();
  const simulateBlowRafRef = useRef<number>();
  const mediaStreamRef = useRef<MediaStream>();
  const audioContextRef = useRef<AudioContext>();
  const highEnergyStartedAtRef = useRef<number>();
  const hasCompletedBlowRef = useRef(false);

  console.log(queryParams, 'queryParams');

  const clearPhaseTimers = useCallback(() => {
    phaseTimersRef.current.forEach(timer => window.clearTimeout(timer));
    phaseTimersRef.current = [];
  }, []);

  const stopListening = useCallback(() => {
    if (micRafRef.current) {
      window.cancelAnimationFrame(micRafRef.current);
      micRafRef.current = undefined;
    }

    if (simulateBlowRafRef.current) {
      window.cancelAnimationFrame(simulateBlowRafRef.current);
      simulateBlowRafRef.current = undefined;
    }

    mediaStreamRef.current?.getTracks().forEach(track => track.stop());
    mediaStreamRef.current = undefined;

    audioContextRef.current?.close().catch(() => undefined);
    audioContextRef.current = undefined;
    highEnergyStartedAtRef.current = undefined;
    setIsSimulatingBlow(false);
  }, []);

  const speakBirthdayLine = useCallback((text: string) => {
    if (!('speechSynthesis' in window)) {
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'zh-CN';
    utterance.rate = 1;
    utterance.pitch = 1.12;
    window.speechSynthesis.speak(utterance);
  }, []);

  const transitionToPhase = useCallback((nextPhase: ScenePhase) => {
    setPhase(nextPhase);
    playUnityAvatarPhase(nextPhase);
  }, []);

  const completeBlow = useCallback(
    (source: 'microphone' | 'simulate') => {
      if (hasCompletedBlowRef.current) {
        return;
      }

      hasCompletedBlowRef.current = true;
      stopListening();
      setBlowProgress(1);
      setPhase('candleOut');
      playUnityBlowComplete(source);
      reportMainAreaButtonClick(
        source === 'microphone' ? '麦克风吹灭蜡烛' : '点击模拟吹灭蜡烛',
      );

      if (celebrateTimerRef.current) {
        window.clearTimeout(celebrateTimerRef.current);
      }

      celebrateTimerRef.current = window.setTimeout(() => {
        transitionToPhase('celebrate');
        speakBirthdayLine('生日快乐，愿望成真！');
      }, 1200);
    },
    [speakBirthdayLine, stopListening, transitionToPhase],
  );

  const startMicDetection = useCallback(async () => {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices) {
      return;
    }

    const AudioContextCtor = getAudioContextCtor();
    if (!AudioContextCtor) {
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          autoGainControl: false,
          echoCancellation: false,
          noiseSuppression: false,
        },
      });
      const audioContext = new AudioContextCtor();
      const analyser = audioContext.createAnalyser();
      const source = audioContext.createMediaStreamSource(stream);
      const samples = new Uint8Array(analyser.fftSize);

      analyser.fftSize = 1024;
      analyser.smoothingTimeConstant = 0.62;
      source.connect(analyser);
      mediaStreamRef.current = stream;
      audioContextRef.current = audioContext;
      await audioContext.resume();

      const tick = () => {
        analyser.getByteTimeDomainData(samples);

        let sum = 0;
        for (let index = 0; index < samples.length; index += 1) {
          const sample = (samples[index] - 128) / 128;
          sum += sample * sample;
        }

        const rms = Math.sqrt(sum / samples.length);
        const normalized = Math.max(0, Math.min(1, (rms - 0.045) / 0.16));
        setBlowProgress(previous => Math.max(normalized, previous * 0.92));

        if (normalized > 0.52) {
          highEnergyStartedAtRef.current =
            highEnergyStartedAtRef.current ?? performance.now();

          if (performance.now() - highEnergyStartedAtRef.current > 520) {
            completeBlow('microphone');
            return;
          }
        } else {
          highEnergyStartedAtRef.current = undefined;
        }

        micRafRef.current = window.requestAnimationFrame(tick);
      };

      micRafRef.current = window.requestAnimationFrame(tick);
    } catch (error) {
      console.error('[birthday-game] microphone unavailable', error);
      stopListening();
    }
  }, [completeBlow, stopListening]);

  const startGame = useCallback(() => {
    reportMainAreaButtonClick('开始生日玩法');
    clearPhaseTimers();
    stopListening();
    window.speechSynthesis?.cancel();

    if (headReactionTimerRef.current) {
      window.clearTimeout(headReactionTimerRef.current);
    }

    hasCompletedBlowRef.current = false;
    setHeadReaction('');
    setIsHeadReacting(false);
    setBlowProgress(0);
    transitionToPhase('intro');
    speakBirthdayLine('我要过生日了，帮我一起吹蜡烛吧。');

    const timeline: Array<[ScenePhase, number]> = [
      ['pickCake', 3000],
      ['cakeShot', 5000],
      ['candleCloseup', 6600],
      ['blowReady', 8200],
    ];

    phaseTimersRef.current = timeline.map(([nextPhase, delay]) =>
      window.setTimeout(() => transitionToPhase(nextPhase), delay),
    );
  }, [clearPhaseTimers, speakBirthdayLine, stopListening, transitionToPhase]);

  const resetGame = useCallback(() => {
    clearPhaseTimers();
    stopListening();
    window.speechSynthesis?.cancel();

    if (headReactionTimerRef.current) {
      window.clearTimeout(headReactionTimerRef.current);
    }

    hasCompletedBlowRef.current = false;
    setHeadReaction('');
    setIsHeadReacting(false);
    setPhase('idle');
    resetUnityAvatar();
    setBlowProgress(0);
    reportMainAreaButtonClick('再玩一次');
  }, [clearPhaseTimers, stopListening]);

  const handleHeadTouch = useCallback(() => {
    const reactions: Partial<Record<ScenePhase, string>> = {
      idle: '嘿嘿，准备好了吗？',
      intro: '别摸啦，我要过生日了！',
      pickCake: '小心蛋糕，我拿稳啦。',
      cakeShot: '轻一点，蛋糕在镜头里呢。',
      candleCloseup: '嘘，蜡烛要许愿啦。',
      blowReady: '摸头可以，记得帮我吹蜡烛！',
      candleOut: '谢谢你的摸摸，愿望送到啦。',
      celebrate: '嘿嘿，生日快乐！',
    };

    if (headReactionTimerRef.current) {
      window.clearTimeout(headReactionTimerRef.current);
    }

    const reactionText = reactions[phase] || '嘿嘿。';

    setHeadReaction(reactionText);
    setIsHeadReacting(true);
    playUnityHeadTouchReaction(phase, reactionText);
    reportMainAreaButtonClick('摸头互动');

    headReactionTimerRef.current = window.setTimeout(() => {
      setHeadReaction('');
      setIsHeadReacting(false);
    }, 1800);
  }, [phase]);

  const simulateBlowByClick = useCallback(() => {
    if (phase !== 'blowReady' || hasCompletedBlowRef.current) {
      return;
    }

    if (simulateBlowRafRef.current) {
      window.cancelAnimationFrame(simulateBlowRafRef.current);
    }

    setIsSimulatingBlow(true);
    const startedAt = performance.now();

    const tick = () => {
      const nextProgress = Math.min(1, (performance.now() - startedAt) / 720);
      setBlowProgress(previous => Math.max(previous, nextProgress));

      if (nextProgress >= 1) {
        completeBlow('simulate');
        return;
      }

      simulateBlowRafRef.current = window.requestAnimationFrame(tick);
    };

    simulateBlowRafRef.current = window.requestAnimationFrame(tick);
  }, [completeBlow, phase]);

  // 初始化日志参数
  useEffect(() => {
    const pageEnterTime = Date.now();

    let logParams: CommonLogParams = {
      enter_from: queryParams?.enter_from || '',
      enter_method: queryParams?.enter_method || '',
      format_owner_id: queryParams?.uid || '',
      item_id: queryParams?.item_id || '',
      request_id: getRequestIdFromQueryParams(queryParams),
      format_content_tag: queryParams?.format_content_tag || '',
      trans_type: queryParams?.trans_type || '',
      page_name: 'index',
    };

    if (queryParams?.interact_work_log_params) {
      try {
        const logParamsString = decodeURIComponent(
          queryParams.interact_work_log_params,
        );
        const parsedParams = JSON.parse(logParamsString);
        logParams = {
          ...logParams,
          enter_from: parsedParams?.enter_from || logParams.enter_from,
          enter_method: parsedParams?.enter_method || logParams.enter_method,
          format_owner_id:
            parsedParams?.format_owner_id || logParams.format_owner_id,
          item_id: parsedParams?.item_id || logParams.item_id,
          request_id: parsedParams?.request_id || logParams.request_id,
          interact_work_id: parsedParams?.interact_work_id,
          interact_work_name: parsedParams?.interact_work_name,
          play_id: parsedParams?.play_id,
          page_name: parsedParams?.interact_work_name,
        };
      } catch (e) {
        console.error('Failed to parse interact_work_log_params:', e);
      }
    }

    console.log(logParams, 'logParams');

    teaInitCommonLogParams(logParams);
    reportAvatarLiveH5View();
    reportAvatarLiveH5Show();
    shouldShowHeader && reportMainAreaButtonsShow(['头像', '分享', '关闭']);

    const stopTenSecondsDurationReport =
      startAvatarLiveH5TenSecondsDurationReport();

    const handleVisibilityChange = () => {
      if (document.hidden) {
        stopTenSecondsDurationReport();
        reportAvatarLiveH5Duration({ duration: Date.now() - pageEnterTime });
      } else {
        reportAvatarLiveH5View();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      stopTenSecondsDurationReport();
    };
  }, []);

  useEffect(() => {
    resetUnityAvatar();
  }, []);

  useEffect(() => {
    if (phase === 'blowReady') {
      startMicDetection();
    }

    return () => {
      if (phase === 'blowReady') {
        stopListening();
      }
    };
  }, [phase, startMicDetection, stopListening]);

  useEffect(() => {
    return () => {
      clearPhaseTimers();
      stopListening();
      window.speechSynthesis?.cancel();

      if (celebrateTimerRef.current) {
        window.clearTimeout(celebrateTimerRef.current);
      }

      if (headReactionTimerRef.current) {
        window.clearTimeout(headReactionTimerRef.current);
        headReactionTimerRef.current = undefined;
      }
    };
  }, [clearPhaseTimers, stopListening]);

  const isCakeFocused =
    phase === 'cakeShot' ||
    phase === 'candleCloseup' ||
    phase === 'blowReady' ||
    phase === 'candleOut' ||
    phase === 'celebrate';
  const speechLine =
    headReaction ||
    (phase === 'intro'
      ? '我要过生日了！'
      : phase === 'celebrate'
        ? '生日快乐，愿望成真！'
        : '');
  const shouldShowSimulateButton = phase === 'blowReady';

  return (
    <div className="container birthday-page">
      {shouldShowHeader ? <IndexHeader uid={queryParams?.uid || ''} /> : null}

      <main
        className={`birthday-stage phase-${phase} ${
          isSimulatingBlow ? 'is-simulating-blow' : ''
        }`}
      >
        <div className="stage-light stage-light-left" />
        <div className="stage-light stage-light-right" />
        <div className="birthday-stars" aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
          <span />
        </div>

        <section
          className={`scene-camera ${isCakeFocused ? 'is-cake-focused' : ''}`}
          aria-label="生日吹蜡烛互动舞台"
        >
          <div
            className={`character ${isHeadReacting ? 'is-head-reacting' : ''}`}
          >
            <div className="character-shadow" />
            <div className="character-head">
              <span className="character-hair" />
              <span className="character-eye character-eye-left" />
              <span className="character-eye character-eye-right" />
              <span className="character-mouth" />
              <span className="party-hat" />
              <button
                type="button"
                className="head-touch-area"
                aria-label="摸摸小人的头"
                onClick={handleHeadTouch}
              />
            </div>
            {isHeadReacting ? (
              <div className="head-hearts" aria-hidden="true">
                <span />
                <span />
              </div>
            ) : null}
            {speechLine ? (
              <div className="speech-bubble" aria-live="polite">
                {speechLine}
              </div>
            ) : null}
            <div className="character-body">
              <span className="character-arm character-arm-left" />
              <span className="character-arm character-arm-right" />
              <span className="character-leg character-leg-left" />
              <span className="character-leg character-leg-right" />
            </div>
            <div className="held-cake" aria-hidden="true">
              <span className="held-cake-top" />
              <span className="held-cake-base" />
              <span className="held-candle" />
            </div>
          </div>

          <div className="cake-closeup" aria-hidden={!isCakeFocused}>
            <div className="cake-plate" />
            <div className="cake-base">
              <span className="cake-cream cake-cream-left" />
              <span className="cake-cream cake-cream-center" />
              <span className="cake-cream cake-cream-right" />
              <span className="cake-sprinkle cake-sprinkle-one" />
              <span className="cake-sprinkle cake-sprinkle-two" />
              <span className="cake-sprinkle cake-sprinkle-three" />
            </div>
            <div className="candle">
              <span className="candle-stick" />
              <span
                className="candle-flame"
                style={{
                  opacity:
                    phase === 'candleOut' || phase === 'celebrate' ? 0 : 1,
                  transform: `translateX(-50%) scale(${Math.max(
                    0.2,
                    1 - blowProgress * 0.72,
                  )}) rotate(${blowProgress * 18}deg)`,
                }}
              />
              <span className="candle-smoke" />
            </div>
          </div>
        </section>

        <section className="interaction-panel">
          {phase === 'idle' ? (
            <button className="primary-action" onClick={startGame}>
              开始
            </button>
          ) : null}

          {phase === 'blowReady' ? (
            <button
              className="fallback-action"
              onClick={simulateBlowByClick}
              disabled={isSimulatingBlow || !shouldShowSimulateButton}
            >
              点击模拟吹气
            </button>
          ) : null}

          {phase === 'celebrate' ? (
            <button className="secondary-action" onClick={resetGame}>
              再玩一次
            </button>
          ) : null}
        </section>
      </main>
    </div>
  );
};

export default App;
