# 项目开发指南

## 项目框架 PIA

> 本项目使用 PIA 开发，官方文档 <https://pia.bytedance.net/llms.txt>

## 项目结构
src/
├── assets/
├── common/
│   ├── components/
│   ├── utils/
├── pages/
│   ├── index/
pia.config.ts

## 需求开发
- 根据用户需求，分析需求，分析交互流程
- 如有需要3d形象配合剧情可以通过调度3d模型的动作和语音来丰富对应的剧情，具体方法参考【开发规范】
- 开发页面要注意严格遵守【开发规范】


【严格遵守以下开发指令】

## 开发规范
#### 新增页面
- 每次新增页面放到pages下，每个页面一个文件夹，文件夹名就是页面的名称，名称采用index-{随机六位hash值}
  - 每个页面文件夹下有index.tsx文件，这个文件就是页面的入口文件
  - 每个页面文件夹下有index.scss文件，这个文件就是页面的样式文件
- 每个页面所涉及的静态资源，比如图片、视频等，都放到assets下，同时要以页面名称作为文件夹名，同pages的文件夹名一致
- 新增页面时需要在pia.config.ts中配置
  - pages中配置页面的入口文件，文件名要和页面文件夹名一致，格式如下
  ```ts
  { name: 文件名, entry: 'src/pages/' + 文件名 + '/index.tsx' },
  ```
  - titleByEntries中配置页面的标题，格式如下
  ```ts
  titleByEntries: {
    文件名: '页面标题',
  },
  ```
- 公共方法都放在utils中
- 每次新增页面，都要有header模块，包含头像、分享关闭按钮等，参考pages/index/index.tsx中的实现，新增内容都要放到新的页面文件夹中，不用直接引用参考文件夹（pages/index）中的文件，不要有任何背景或者模糊效果
- 新增页面时要提供一个标题，标题用在分享、页面title里（pia.config.ts中配置titleByEntries）
- 生成页面代码要注意移动端样式适配
- 页面的顶部除了header组件之外，不要有任何文字或者交互元素，比如按钮、链接等
- 页面中的文字内容或交互元素距离页面底部不能少于 55px
- 页面中不要实现静音功能
- 字体只能使用-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;，不要使用其他字体，参考pages/index/index.scss中的实现
- 页面背景要透明，不要有任何背景颜色或者模糊效果

#### 图片相关
- 如果有提供图片，要把图片下载到根目录assets对应的目录下，文件名要和页面名称一致

#### 动作相关
- 实现功能时，可以从docs/action_list.json中的动作列表，根据场景、心情、功能等因素选取对应的动作，然后调用utils/jsb.ts中的sendAction方法发送动作
- 如果需要角色说话则需要把文字放到content字段中，注意一定要有动作id
- action_id: 动作id，从docs/action_list.json中获取
```ts
import { sendAction } from '../utils/jsb';

sendAction({
  content: '点击了按钮',
  action_id: '1234556',
  extra: {},
});
```

#### 打字机效果
- 如果有打字机效果要注意实现，不要丢失文字，尤其是首字
#### 埋点相关
开发完一个页面给这个页面增加所有埋点，方法都在utils/tea.ts中，要按照以下规范
- 初始化公共参数，使用方法teaInitCommonLogParams，参数: page_name直接使用页面名称，format_owner_id使用queryParams的uid，request_id使用utils/url.ts中的getRequestIdFromQueryParams方法获取， 其他公共参数都直接按照对应字段从queryParams里取
- 页面曝光上报，在进入页面即上报，以及在页面可见时上报，使用方法reportAvatarLiveH5View
- 页面展示曝光，在请求接口后上报，使用方法reportAvatarLiveH5Show
- 按钮展示上报，使用方法reportAvatarLiveH5Click，上报参数module_name统一使用main_area,element_name使用按钮的名字；
- 按钮点击上报，按钮点击的时候，使用方法reportAvatarLiveH5Click，参数跟按钮展示一样
- 页面退出上报页面停留时长，在page 不可见时上报，使用函数 reportAvatarLiveH5Duration，除了公共参数还有duration参数，值是从进入页面开始计时，算到当前多少毫秒，参考如下
```
const handleVisibilityChange = () => {
      if (document.hidden) {
        stopTenSecondsDurationReport();
        reportAvatarLiveH5Duration({ duration: Date.now() - pageEnterTime });
      } else {
        reportAvatarLiveH5View();
      }
    };

    document.addEventListener('visibilitychange',handleVisibilityChange);
```
- 间隔上报，进入页面就开始启动，上报方法用startAvatarLiveH5TenSecondsDurationReport
- 如果用户进行的交互（如点击按钮）事件回调里有涉及到 jsb 调用（除了日志上报），需要在 jsb 调用结束时上报 jsb 调用的结果，参考如下
```tsx
import { reportAvatarLiveH5JsbCallbackResult } from '../utils/tea';

const Demo = () => {
  const handleClick = (params: { elementName: string }) => {
    // 如果点击交互事件里调用了 jsb 调用，需要在 jsb 调用结束时上报 jsb 调用的结果，xxx 为事件名称
    asyncCall('xxx' as any, {}).then(res => {
      if (res.code === 1) {
        reportAvatarLiveH5JsbCallbackResult({
          element_name: params.elementName,
          result_name: `${xxx}_success`,
        });
      } else {
        reportAvatarLiveH5JsbCallbackResult({
          element_name: params.elementName,
          result_name: `${xxx}_fail`,
        });
      }
    });
  }

  return (
    <Button onClick={() => handleClick({ elementName: '点击按钮' })}>点击按钮</Button>
  );
};
```

## 开发流程
#### 启动项目
  ```bash
  pnpm install
  ```
#### 编译项目
  ```bash
  pnpm build build
  ```
#### 压缩
把dist目录压缩成zip文件，文件名是dist_[页面名称].zip，放到dist目录下
#### 上传cdn
上传cdn，执行命令
```bash
  node script/uploadCdn.js dist_[页面名称]
```
#### 预览项目
线上地址：https://lf3-static.bytednsdoc.com/obj/eden-cn/yhahch_upfbvk/ljhwZthlaukjlkulzlp/douyin_avatar_interactive_works/new/[页面名称]/html/[页面名称].html


  
