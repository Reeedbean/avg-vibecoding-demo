import { globalProps } from '@annie/api';

/** 获取容器启动参数：设备、schema、urlQuery... */
export const getGlobalProps = () => globalProps;

export type GlobalQuery = {
  [key: string]: string;
  // home page 研发自定义参数
  open_status_setting?: string; // 是否默认打开状态管理弹窗，有值打开，无值则关闭
  // schema通参
  should_full_screen?: string;
  status_bar_bg_color?: string;
  // 以下两个是埋点通参
  enter_from?: string;
  /** 通参：页面进入方式 */
  enter_method?: string;
  /** 通参：页面入口名称 */
  entrance_name?: string;
  // 激活页面用，快速初始化激活状态
  avatar_status?: string;
  // 分身状态开启引导，只有'1'才生效
  open_guide?: string;
  // topicDetail页面专用参数
  topic?: string;
  start_date?: string;
  end_date?: string;
  statistic_date?: string;
  // 模型信息历史变更记录
  modelInfoList?: string;
  // 模型id:
  im_bot_id?: string;
  // 新容器
  interactiveTopic?: string;
  /** 帮我回：聚类任务ID */
  content_cluster_task_id?: string;
  /** 帮我回：视频ID */
  item_id?: string;
  /** 进房来源  */
  enter_source?: string;
  /** format空间id */
  format_id?: string;
  /** 容器id，用于关闭指定容器 */
  webview_id?: string;
};

// export const isInDouyin = () =>
//   String(globalProps.aid || globalProps.appID || 0) === DOUYIN_APP_ID;
export const isInDouyin = () => Boolean(globalProps.aid || globalProps.appID);

const lowerCaseOs = () => globalProps.os?.toLocaleLowerCase();

export const isIOS = () => lowerCaseOs() === 'ios';

export const isAndroid = () => lowerCaseOs() === 'android';
