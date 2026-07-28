import { sendAction } from 'src/utils/jsb';

export type UnityScenePhase =
  | 'idle'
  | 'intro'
  | 'pickCake'
  | 'cakeShot'
  | 'candleCloseup'
  | 'blowReady'
  | 'candleOut'
  | 'celebrate';

type UnityCommandKind = 'phase' | 'head_touch' | 'blow_complete' | 'reset';

type UnityAvatarCommand = {
  version: 1;
  kind: UnityCommandKind;
  phase: UnityScenePhase;
  animationId: string;
  animationName: string;
  speech?: string;
  loop?: boolean;
  source?: 'microphone' | 'simulate';
  cakeLayer: 'web';
  timestamp: number;
};

type UnitySendMessageBridge = {
  SendMessage: (
    gameObjectName: string,
    methodName: string,
    parameter?: string,
  ) => void;
};

type UnityWindow = typeof window & {
  BirthdayUnityAvatar?: {
    dispatch?: (command: UnityAvatarCommand) => void;
    applyCommand?: (payload: string) => void;
  };
  UnityInstance?: UnitySendMessageBridge;
  unityInstance?: UnitySendMessageBridge;
};

const UNITY_GAME_OBJECT = 'BirthdayAvatarController';
const UNITY_METHOD = 'ApplyWebCommand';

const ANIMATION = {
  idle: {
    id: '60855444484610',
    name: '自然站立，面带微笑看向玩家方向',
  },
  intro: {
    id: '60861619218178',
    name: '对着镜头挥手微笑',
  },
  pickCake: {
    id: '60861619216386',
    name: '身体微微前倾看向摊位，眼神好奇',
  },
  cakeShot: {
    id: '60855444483330',
    name: '自然站立，身体放松，轻微转头看向大屏幕方向',
  },
  candleCloseup: {
    id: '60855444483586',
    name: '身体微微前倾，面露期待，看向玩家方向',
  },
  blowReady: {
    id: '60861619217922',
    name: '站立深呼吸，肩膀轻轻上下起伏',
  },
  candleOut: {
    id: '60855444484098',
    name: '身体微微后仰，眼睛睁大，面露惊喜',
  },
  celebrate: {
    id: '60855444485378',
    name: '角色开心地向上跳跃，同时双手举到胸前比耶，表情兴奋',
  },
  headTouch: {
    id: '60855444485634',
    name: '角色温柔地点头，随后轻轻挥手，表情柔和温暖',
  },
};

const PHASE_COMMAND: Record<
  UnityScenePhase,
  {
    animationId: string;
    animationName: string;
    speech?: string;
    loop?: boolean;
  }
> = {
  idle: {
    animationId: ANIMATION.idle.id,
    animationName: ANIMATION.idle.name,
    loop: true,
  },
  intro: {
    animationId: ANIMATION.intro.id,
    animationName: ANIMATION.intro.name,
    speech: '我要过生日了，帮我一起吹蜡烛吧。',
  },
  pickCake: {
    animationId: ANIMATION.pickCake.id,
    animationName: ANIMATION.pickCake.name,
  },
  cakeShot: {
    animationId: ANIMATION.cakeShot.id,
    animationName: ANIMATION.cakeShot.name,
  },
  candleCloseup: {
    animationId: ANIMATION.candleCloseup.id,
    animationName: ANIMATION.candleCloseup.name,
  },
  blowReady: {
    animationId: ANIMATION.blowReady.id,
    animationName: ANIMATION.blowReady.name,
    loop: true,
  },
  candleOut: {
    animationId: ANIMATION.candleOut.id,
    animationName: ANIMATION.candleOut.name,
  },
  celebrate: {
    animationId: ANIMATION.celebrate.id,
    animationName: ANIMATION.celebrate.name,
    speech: '生日快乐，愿望成真！',
    loop: true,
  },
};

const buildCommand = (
  kind: UnityCommandKind,
  phase: UnityScenePhase,
  params: Omit<
    UnityAvatarCommand,
    'version' | 'kind' | 'phase' | 'cakeLayer' | 'timestamp'
  >,
): UnityAvatarCommand => ({
  version: 1,
  kind,
  phase,
  cakeLayer: 'web',
  timestamp: Date.now(),
  ...params,
});

const emitToUnityRuntime = (command: UnityAvatarCommand) => {
  const win = window as UnityWindow;
  const payload = JSON.stringify(command);

  try {
    if (win.BirthdayUnityAvatar?.dispatch) {
      win.BirthdayUnityAvatar.dispatch(command);
      return true;
    }

    if (win.BirthdayUnityAvatar?.applyCommand) {
      win.BirthdayUnityAvatar.applyCommand(payload);
      return true;
    }

    const unityInstance = win.UnityInstance || win.unityInstance;
    if (unityInstance?.SendMessage) {
      unityInstance.SendMessage(UNITY_GAME_OBJECT, UNITY_METHOD, payload);
      return true;
    }
  } catch (error) {
    console.warn('[birthday-unity] SendMessage failed', error);
  }

  return false;
};

const sendAvatarAction = (command: UnityAvatarCommand) => {
  void sendAction({
    action_id: command.animationId,
    content: command.speech,
    extra: {
      unity_command: command,
      unity_game_object: UNITY_GAME_OBJECT,
      unity_method: UNITY_METHOD,
    },
  }).catch(error => {
    console.warn('[birthday-unity] sendAction failed', error);
  });
};

const dispatchUnityAvatarCommand = (command: UnityAvatarCommand) => {
  const hasUnityRuntime = emitToUnityRuntime(command);
  sendAvatarAction(command);

  if (!hasUnityRuntime) {
    console.info('[birthday-unity] fallback web character active', command);
  }
};

export const playUnityAvatarPhase = (phase: UnityScenePhase) => {
  dispatchUnityAvatarCommand(
    buildCommand('phase', phase, PHASE_COMMAND[phase]),
  );
};

export const playUnityHeadTouchReaction = (
  phase: UnityScenePhase,
  speech: string,
) => {
  dispatchUnityAvatarCommand(
    buildCommand('head_touch', phase, {
      animationId: ANIMATION.headTouch.id,
      animationName: ANIMATION.headTouch.name,
      speech,
    }),
  );
};

export const playUnityBlowComplete = (source: 'microphone' | 'simulate') => {
  dispatchUnityAvatarCommand(
    buildCommand('blow_complete', 'candleOut', {
      animationId: ANIMATION.candleOut.id,
      animationName: ANIMATION.candleOut.name,
      source,
    }),
  );
};

export const resetUnityAvatar = () => {
  dispatchUnityAvatarCommand(
    buildCommand('reset', 'idle', {
      animationId: ANIMATION.idle.id,
      animationName: ANIMATION.idle.name,
      loop: true,
    }),
  );
};
