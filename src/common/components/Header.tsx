import React, { type FC } from 'react';
import img from '../img/PIALogo.png';

export const Header: FC = () => {
  return (
    <>
      <div className="logo">
        <img src={img} alt="" />
        <span>PIA</span>
      </div>
      <h1 className="header">
        <p>
          <span>Build</span> <b>instant</b>
        </p>
        <p>web applications</p>
        <p>
          that <b>breaks</b>
        </p>
        <p>
          through <b>webview</b>
        </p>
      </h1>
    </>
  );
};
