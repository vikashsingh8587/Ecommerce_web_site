import React from 'react';
import './IntroAnimation.css';

const IntroAnimation = ({ siteName = 'Croissant Ecommerce & Donation Website', onFinish }) => {
  return (
    <div className="intro-overlay" role="dialog" aria-label="Intro animation">
      {/* left falling badge (reuse) */}
      <div className="falling left" aria-hidden="true">
        <div className="badge">Reuse</div>
      </div>

      {/* right falling badge (recycle) */}
      <div className="falling right" aria-hidden="true">
        <div className="badge recycle">Recycle</div>
      </div>

      <div className="intro-content center-animate">
        <h1 className="intro-title">Save Earth</h1>
        <p className="intro-subtitle">{siteName}</p>
      </div>

      <button
        className="intro-skip"
        onClick={onFinish}
        aria-label="Skip intro"
      >
        Skip
      </button>
    </div>
  );
};

export default IntroAnimation;
