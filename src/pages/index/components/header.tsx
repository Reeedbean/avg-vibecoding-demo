import type React from 'react';
import { useEffect, useState } from 'react';

import { asyncCall } from '@annie/api';
import {
  IconCloseStroke,
  IconShare,
} from '@okee-fe/react-icons-ai-doppelganger';
import { closeWebview } from 'src/utils/jsb';
import {
  reportAvatarLiveH5Show,
  reportMainAreaButtonClick,
  reportMainAreaButtonsShow,
} from 'src/utils/tea';

export const IndexHeader: React.FC<{
  uid?: string;
}> = ({ uid }) => {
  const [avatarImg, setAvatarImg] = useState('');
  const [avatarName, setAvatarName] = useState('');
  const [shareImg, setShareImg] = useState('');

  useEffect(() => {
    asyncCall('x.request' as any, {
      addCommonParams: true,
      method: 'POST',
      url: 'https://webcast.amemv.com/webcast/format/get_avatar_profile',
      body: {
        avatar_i_d: JSON.stringify({ uid: uid || '' }),
      },
      headers: {
        'Content-Type': 'application/json',
        'x-janus-log': 'debug',
      },
    }).then(res => {
      reportAvatarLiveH5Show();
      if (
        res.code === 1 &&
        (res?.httpCode === 200 || res?.data?.httpCode === 200)
      ) {
        const data = res?.response || res?.data?.response || {};
        setAvatarImg(data?.avatar_thumb?.url_list?.[0] || '');
        setAvatarName(data?.avatar_alias_name || '');
        const image =
          data?.avatar_large?.url_list?.[0] ||
          data?.avatar_thumb?.url_list?.[0] ||
          '';
        setShareImg(image);
      }
    });
  }, [uid]);

  useEffect(() => {
    reportMainAreaButtonsShow(['头像', '分享', '关闭']);
  }, []);

  const handleClose = () => {
    reportMainAreaButtonClick('关闭');
    closeWebview();
  };

  const handleShare = () => {
    reportMainAreaButtonClick('分享');
    // @ts-expect-error x.share
    asyncCall('sharePanel', {
      title: '一起帮我吹灭生日蜡烛',
      desc: avatarName ? `@${avatarName} 的生日愿望` : '生日愿望吹蜡烛',
      innerUrl: `sslocal://webcast_webview/?url=${window.location.href}`,
      url: `sslocal://webcast_webview/?url=${window.location.href}`,
      platform: 'share_qrcode',
      image: shareImg || '',
      qrcode: 1,
      awe_type: '2618',
      hideContacts: 1,
      msg_track: 'h5_avatar_interact',
      shareEntriesForbidList: [
        'weixin',
        'weixin_moments',
        'weibo',
        'qq',
        'qzone',
        'more',
        'save_img_to_local',
      ],
      hideShareItems: 1,
      shareChannels: [
        // { platform_id: 'weixin', mode: 7 },
        // { platform_id: 'weixin_moments', mode: 7 },
      ],
    });
  };

  const handleClickAvatar = () => {
    reportMainAreaButtonClick('头像');
    asyncCall('x.open' as any, {
      schema: `sslocal://user/profile?uid=${uid || ''}&type=popup`,
    });
  };

  return (
    <div className="top-bar">
      <div className="user-info">
        <div className="avatar-wrapper">
          <img
            src={avatarImg || 'https://picsum.photos/80/80?random=1'}
            alt="avatar"
            onClick={handleClickAvatar}
            className="avatar"
          />
        </div>
        <div className="user-details">
          <div className="user-name">{avatarName}</div>
        </div>
      </div>

      <div className="right-actions">
        <IconShare className="top-bar-btn share-btn" onClick={handleShare} />
        <IconCloseStroke
          className="top-bar-btn close-btn"
          onClick={handleClose}
        />
      </div>
    </div>
  );
};
