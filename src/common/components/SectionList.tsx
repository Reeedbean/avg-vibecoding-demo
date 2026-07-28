import React, { type FC, type PropsWithChildren, type ReactNode } from 'react';

const Section: FC<{ title: string; desc: ReactNode }> = ({ title, desc }) => {
  return (
    <section>
      <h3>{title}</h3>
      <div>{desc}</div>
    </section>
  );
};

export const SectionList: FC<
  PropsWithChildren<{
    list?: Array<{ title: string; desc: ReactNode }>;
  }>
> = ({ list = features }) => {
  if (!list?.length) {
    return null;
  }

  return (
    <div className="wrap">
      {list.map(({ title, desc }) => {
        return <Section key={title} title={title} desc={desc} />;
      })}
    </div>
  );
};

export const features = [
  {
    title: 'Progressive',
    desc: '以 Web 标准为起点，结合 “端能力” 渐进式地提升 Web 应用的性能。',
  },
  {
    title: 'Performant',
    desc: '跳出 Webview 来优化 Web 性能，如 Prefetch、PreRender、NSR 等。',
  },
  {
    title: 'Business-friendly',
    desc: '直面各类场景中业务关注的性能和用户体验问题，各类能力开箱即用。',
  },
];
