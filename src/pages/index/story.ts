import rootVideo from 'src/assets/index/root.mp4';

export interface StoryChoice {
  text: string;
  nextNodeId: string;
}

export interface StoryNode {
  nodeId: string;
  videoUrl: string;
  aside: string;
  dialogue: string;
  question: string;
  choices: StoryChoice[];
}

export const STORY_ROOT_NODE_ID = 'root';

export const STORY_NODES: StoryNode[] = [
  {
    nodeId: 'root',
    videoUrl: rootVideo,
    aside: '整理旧物翻出陌生旧信，伴侣忽然发来了邀约消息',
    dialogue: '哎这封信是谁寄的呀？居然连个落款都没有~',
    question: '面对陌生旧信和伴侣的邀约，你先处理哪件事？',
    choices: [
      {
        text: '先拆信看看内容',
        nextNodeId: 'root-1',
      },
      {
        text: '先回伴侣的邀约消息',
        nextNodeId: 'root-2',
      },
    ],
  },
  {
    nodeId: 'root-1',
    videoUrl:
      'https://lf6-bigspeech-sign.bytetos.com/bigspeech-platform/7633442583704076329/avatarfilm/render_videos/root-1_cgt-20260428003550-5txjb.mp4?lk3s=ec46513b&x-expires=1863708040&x-signature=YRkVrpCQhTn8eXKkbEUPcuT%2FTXw%3D',
    aside: '信里掉出旧漫展票根，背面写着你早已忘记的约定',
    dialogue: '居然是三年前那场漫展的票！我居然把这事忘了~',
    question: '想起当年没完成的约定，你接下来打算怎么做？',
    choices: [
      {
        text: '直接去约定的打卡点看看',
        nextNodeId: 'root-1-1',
      },
      {
        text: '拍票根发给伴侣问记不记得',
        nextNodeId: 'root-1-2',
      },
    ],
  },
  {
    nodeId: 'root-1-1',
    videoUrl:
      'https://lf6-bigspeech-sign.bytetos.com/bigspeech-platform/7633437932703694891/avatarfilm/render_videos/root-1-1_cgt-20260428004051-4msvr.mp4?lk3s=ec46513b&x-expires=1863708323&x-signature=f861%2F2jkhEwaShKNPuafguvWKFk%3D',
    aside: '老槐树下放着你想要的手办，便签是三年前的自己留的',
    dialogue: '原来这是我跟自己的约定啊！居然还让他帮我保管~',
    question: '',
    choices: [],
  },
  {
    nodeId: 'root-1-2',
    videoUrl:
      'https://lf3-bigspeech-sign.bytetos.com/bigspeech-platform/7633449398336487478/avatarfilm/render_videos/root-1-2_cgt-20260428004926-vlkwl.mp4?lk3s=ec46513b&x-expires=1863708842&x-signature=XYtvNXJqzSck%2B5QlpBiy75QUhqY%3D',
    aside: '伴侣说当年陪你存了手办等三小时，现在早就没期待了',
    dialogue: '啊...原来是我当年爽约了，好对不起他呀...',
    question: '',
    choices: [],
  },
  {
    nodeId: 'root-2',
    videoUrl:
      'https://lf26-bigspeech-sign.bytetos.com/bigspeech-platform/7633442264466980900/avatarfilm/render_videos/root-2_cgt-20260428005406-lk682.mp4?lk3s=ec46513b&x-expires=1863709126&x-signature=wXcHeBYlsnmeqjMksS9WOr6EZJY%3D',
    aside: '伴侣说在常去的动漫咖啡馆留了东西，让你过去取',
    dialogue: '神神秘秘的？那我马上收拾收拾就过去~',
    question: '出门前你会特意带上哪样东西赴约？',
    choices: [
      {
        text: '带上刚翻到的那封无名旧信',
        nextNodeId: 'root-2-1',
      },
      {
        text: '带上上次没送出去的联名周边',
        nextNodeId: 'root-2-2',
      },
    ],
  },
  {
    nodeId: 'root-2-1',
    videoUrl:
      'https://lf26-bigspeech-sign.bytetos.com/bigspeech-platform/7633449443454517284/avatarfilm/render_videos/root-2-1_cgt-20260428005858-mfskb.mp4?lk3s=ec46513b&x-expires=1863709399&x-signature=RDSj2d9JfCyg5VO%2FF198BH1000o%3D',
    aside: '桌上摆着同款票根，便签说信是他当年故意放你旧物箱的',
    dialogue: '好啊你居然憋了三年的小秘密！居然还逗我~',
    question: '',
    choices: [],
  },
  {
    nodeId: 'root-2-2',
    videoUrl:
      'https://lf6-bigspeech-sign.bytetos.com/bigspeech-platform/7633459129083854889/avatarfilm/render_videos/root-2-2_cgt-20260428010324-6d6ck.mp4?lk3s=ec46513b&x-expires=1863709665&x-signature=uQA2HgTqArX5dFoqx4iC%2BYOzktI%3D',
    aside: '你放下周边，看到手办旁的便签问你是不是忘了当年的约定',
    dialogue: '我...我刚才整理旧物太急，确实没想起这事...',
    question: '',
    choices: [],
  },
];

export const STORY_NODE_MAP = STORY_NODES.reduce<Record<string, StoryNode>>(
  (accumulator, node) => {
    accumulator[node.nodeId] = node;
    return accumulator;
  },
  {},
);

export const STORY_VIDEO_URLS = STORY_NODES.map(node => node.videoUrl);
