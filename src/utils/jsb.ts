import { asyncCall } from '@annie/api';
import { isInDouyin } from 'src/constants/env';
import { getUrlSearchParams } from 'src/utils/url';

type AsyncCallParams<T extends string> = any;
type RTCMessageType = string | number;
type RTCMessagePayload = Record<string, any>;
type SendRTCMessageCallback = (success: boolean, messageId: number) => void;
type JsbResult = {
  success: boolean;
  messageId: number;
  raw?: any;
};
type SendActionParams = {
  content?: string;
  action_id: string;
  extra?: Record<string, unknown>;
};

const RTC_SERVICE_METHOD = 'format.avatarRTCService';

const generateUUID = () =>
  'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, char => {
    const randomValue = (Math.random() * 16) | 0;
    const uuidValue = char === 'x' ? randomValue : (randomValue & 0x3) | 0x8;

    return uuidValue.toString(16);
  });

const getRTCDataFromQuery = () => {
  const queryParams = getUrlSearchParams();
  const rawData = queryParams?.data;

  if (!rawData) {
    return {};
  }

  try {
    return JSON.parse(decodeURIComponent(rawData));
  } catch (error) {
    console.warn('[jsb] parse query.data failed', error);
    return {};
  }
};

const getRTCSessionId = () =>
  (getRTCDataFromQuery() as { avatar_format_uuid?: string })
    ?.avatar_format_uuid || '';

const getRTCContextFromQuery = () => {
  const rtcData = getRTCDataFromQuery() as {
    roomId?: string;
    serverUid?: string;
  };

  return {
    roomId: rtcData?.roomId || '',
    serverUid: rtcData?.serverUid || '',
  };
};

/** 关闭指定webview，不传id关闭当前 */
export const closeWebview = (webViewId?: string, animated = true) => {
  if (!isInDouyin()) {
    window.history.back();
    return Promise.resolve(undefined);
  }

  try {
    return Promise.resolve(
      asyncCall('x.close' as any, { containerID: webViewId, animated }),
    ).catch(error => {
      console.warn('[jsb] x.close failed', error);
      return undefined;
    });
  } catch (error) {
    console.warn('[jsb] x.close failed', error);
    return Promise.resolve(undefined);
  }
};

export const reportLog = (params: AsyncCallParams<'x.reportAppLog'>) => {
  console.log('x.reportAppLog', params);
  try {
    return Promise.resolve(
      asyncCall('x.reportAppLog' as any, params as any),
    ).catch(error => {
      console.warn('[jsb] x.reportAppLog failed', error);
      return undefined;
    });
  } catch (error) {
    console.warn('[jsb] x.reportAppLog failed', error);
    return Promise.resolve(undefined);
  }
};

export const sendRTCMessages = (
  msgType: RTCMessageType,
  roomId: string,
  payload: RTCMessagePayload,
  toUserID: string,
  callback: SendRTCMessageCallback = () => {},
): Promise<JsbResult> => {
  const sessionID = getRTCSessionId();
  if (!sessionID || !roomId || !toUserID) {
    callback(false, 0);
    return Promise.resolve({ success: false, messageId: 0 });
  }

  const messageParams = {
    msg_type: msgType,
    msg_id: `${roomId}_${generateUUID()}`,
    msg_idx: Math.floor(Date.now() / 1000),
    payload: (() => {
      try {
        return JSON.stringify(payload || {});
      } catch (error) {
        console.warn('[jsb] sendRTCMessages payload stringify failed', error);
        return '';
      }
    })(),
  };

  const realParams = {
    sessionID,
    type: 'send_message',
    params: {
      user_id: toUserID,
      message_string: JSON.stringify(messageParams),
    },
  };

  try {
    return Promise.resolve(
      asyncCall(RTC_SERVICE_METHOD as any, realParams as any),
    )
      .then(res => {
        const success = Boolean(res?.data?.success ?? res?.success);
        const messageId = Number(res?.data?.msgId ?? res?.msgId ?? 0);

        callback(success, messageId);

        return { success, messageId, raw: res };
      })
      .catch(error => {
        console.warn('[jsb] sendRTCMessages failed', error);
        callback(false, 0);
        return { success: false, messageId: 0, raw: undefined };
      });
  } catch (error) {
    console.warn('[jsb] sendRTCMessages failed', error);
    callback(false, 0);
    return Promise.resolve({ success: false, messageId: 0, raw: undefined });
  }
};

export const sendRTCMessage = sendRTCMessages;

export const sendAction = (params: SendActionParams) => {
  const { roomId, serverUid } = getRTCContextFromQuery();
  console.log('sendAction', params);

  if (!isInDouyin()) {
    return Promise.resolve({ success: false, messageId: 0, raw: undefined });
  }

  return sendRTCMessage(
    15,
    roomId,
    params ?? {},
    serverUid,
    (success, messageId) => {
      console.log('send rtc message', success, messageId);
    },
  );
};
