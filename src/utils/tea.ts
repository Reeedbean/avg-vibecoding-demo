import {
  type ElementsTrackerInstance,
  initElementsTracker,
} from '@dp/applog-sdk-elements-tracker';
import { reportLog } from './jsb';

export type TeaLogParams = Parameters<typeof reportLog>[0];

export interface CommonLogParams {
  /** 页面 */
  enter_from: string;
  /** 进入方式 */
  enter_method: string;
  /** 作者uid */
  format_owner_id: string;
  /** 作品id */
  item_id: string;
  /** 请求id */
  request_id: string;
  /** 分身素材标签 */
  format_content_tag: string;
  /** 异形卡分类 */
  trans_type: string;
  /** 页面名称 */
  page_name: string;
  /** 互动作品id */
  interact_work_id?: string;
  /** 互动作品名称 */
  interact_work_name?: string;
  /** play_id */
  play_id?: string;
}

export type TeaEventParams = Record<string, any>;
const MAIN_AREA_MODULE_NAME = 'main_area';
const TEN_SECONDS_DURATION_MS = 10000;

export const TEA_EVENTS = {
  pageView: 'avatar_live_h5_page_view',
  pageShow: 'avatar_live_h5_page_show',
  elementShow: 'avatar_live_h5_element_show',
  elementClick: 'avatar_live_h5_element_click',
  pageDuration: 'avatar_live_h5_duration',
  tenSecondsDuration: 'avatar_live_h5_10s_duration',
  jsbCallbackResult: 'avatar_live_h5_result',
} as const;

let commonLogParams: CommonLogParams | undefined;

export const teaInitCommonLogParams = (params: CommonLogParams) => {
  commonLogParams = params;
};

/**
 * 统一合并页面通参与业务参数，并在通参未初始化时延迟重试。
 */
export const sendLog = (event: string, params?: TeaEventParams) => {
  if (!commonLogParams) {
    setTimeout(() => sendLog(event, params), 500);
    return;
  }

  return reportLog({
    eventName: event,
    params: {
      ...commonLogParams,
      ...params,
    },
  } as TeaLogParams);
};

export const reportTea = (params: TeaLogParams) => {
  return reportLog(params);
};

export const reportAvatarLiveH5View = (params?: TeaEventParams) => {
  return sendLog(TEA_EVENTS.pageView, params);
};

export const reportAvatarLiveH5Show = (params?: TeaEventParams) => {
  return sendLog(TEA_EVENTS.pageShow, params);
};

export const reportAvatarLiveH5ElementShow = (params?: TeaEventParams) => {
  return sendLog(TEA_EVENTS.elementShow, params);
};

export const reportAvatarLiveH5ElementClick = (params?: TeaEventParams) => {
  return sendLog(TEA_EVENTS.elementClick, params);
};

export const reportMainAreaButtonShow = (elementName: string) => {
  return reportAvatarLiveH5ElementShow({
    module_name: MAIN_AREA_MODULE_NAME,
    element_name: elementName,
  });
};

export const reportMainAreaButtonsShow = (elementNames: string[]) => {
  elementNames.forEach(name => {
    reportMainAreaButtonShow(name);
  });
};

export const reportMainAreaButtonClick = (elementName: string) => {
  return reportAvatarLiveH5ElementClick({
    module_name: MAIN_AREA_MODULE_NAME,
    element_name: elementName,
  });
};

export const reportAvatarLiveH5JsbCallbackResult = (params?: TeaEventParams) => {
  return sendLog(TEA_EVENTS.jsbCallbackResult, {
    module_name: MAIN_AREA_MODULE_NAME,
    ...params,
  });
};

export const reportAvatarLiveH5Duration = (params?: TeaEventParams) => {
  return sendLog(TEA_EVENTS.pageDuration, params);
};

export const reportAvatarLiveH5TenSecondsDuration = (
  params?: TeaEventParams,
) => {
  return sendLog(TEA_EVENTS.tenSecondsDuration, {
    ...params,
    duration: TEN_SECONDS_DURATION_MS,
  });
};

const initAvatarLiveH5ElementsTracker = (): ElementsTrackerInstance => {
  return initElementsTracker({
    eventName: 'predefine_element_click',
    click: true,
    exposure: false,
    getCommonParams: () => ({
      page_name: commonLogParams?.page_name || '',
      module_name: MAIN_AREA_MODULE_NAME,
      enter_from: commonLogParams?.enter_from || '',
      enter_method: commonLogParams?.enter_method || '',
      format_owner_id: commonLogParams?.format_owner_id || '',
      request_id: commonLogParams?.request_id || ''
    }),
    report(eventName, params, context) {
      const nextParams = {
        ...params,
        h5_extra: {
          ...((params.h5_extra || {}) as Record<string, unknown>),
          element_path: context.elementPath,
        },
      };

      console.log('[elements-tracker] report', eventName, nextParams);
      sendLog(eventName, nextParams);
    },
  });
};

export const avatarLiveH5ElementsTracker = initAvatarLiveH5ElementsTracker();

/**
 * 返回清理函数，供页面卸载时停止 10 秒间隔上报。
 */
export const startAvatarLiveH5TenSecondsDurationReport = (
  params?: TeaEventParams,
) => {
  const timerId = setInterval(() => {
    reportAvatarLiveH5TenSecondsDuration(params);
  }, TEN_SECONDS_DURATION_MS);

  return () => {
    clearInterval(timerId);
  };
};

export default {
  teaInitCommonLogParams,
  sendLog,
  reportTea,
  reportAvatarLiveH5View,
  reportAvatarLiveH5Show,
  reportAvatarLiveH5ElementShow,
  reportAvatarLiveH5ElementClick,
  avatarLiveH5ElementsTracker,
  reportMainAreaButtonShow,
  reportMainAreaButtonsShow,
  reportMainAreaButtonClick,
  reportAvatarLiveH5Duration,
  reportAvatarLiveH5TenSecondsDuration,
  startAvatarLiveH5TenSecondsDurationReport,
};
