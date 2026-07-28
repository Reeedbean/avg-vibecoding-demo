export default {
  urlRewrite: {
    'https?://fenshen.douyin.com': 'http://127.0.0.1:5588',
    'wss?://fenshen.douyin.com:5588/webpack-hmr':
      'ws://127.0.0.1:5588/webpack-hmr',
    'https://fenshen.douyin.com/ttwid': 'https://fenshen.douyin.com/ttwid',
    'https://fenshen.douyin.com/passport':
      'https://fenshen.douyin.com/passport',
    'https://fenshen.douyin.com/api/avatar':
      'https://fenshen.douyin.com/api/avatar',
  },
};
