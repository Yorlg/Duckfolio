import { PixelWalker } from './PixelWalker';

export function PixelSky() {
  return (
    <div className="pixel-sky" aria-hidden="true">
      <svg className="pixel-light" viewBox="0 0 20 20">
        <path
          className="pixel-sun"
          fill="#ffcf60"
          d="M7 2h6v1h2v2h2v2h1v6h-1v2h-2v2h-2v1H7v-1H5v-2H3v-2H2V7h1V5h2V3h2Z"
        />
        <path
          className="pixel-moon"
          fill="#fff2af"
          d="M9 2h4v1h-2v2H9v6h2v2h2v1h4v-1h1v2h-2v2h-3v1H7v-1H5v-2H3v-2H2V8h1V6h1V5h1V4h2V3h2Z"
        />
      </svg>
      <svg className="pixel-clouds" viewBox="0 0 240 100">
        <g>
          <use href="/profile-pixels.svg#cloud" x="-12" y="21" />
          <use href="/profile-pixels.svg#cloud" x="164" y="13" />
          <use href="/profile-pixels.svg#cloud" x="202" y="72" />
        </g>
        <g>
          <use href="/profile-pixels.svg#wisp" x="52" y="8" />
          <use href="/profile-pixels.svg#wisp" x="12" y="61" />
          <use href="/profile-pixels.svg#wisp" x="212" y="35" />
        </g>
      </svg>
    </div>
  );
}

export function PixelMeadow() {
  return (
    <div className="pixel-meadow" aria-hidden="true">
      <PixelWalker />
      <svg
        className="pixel-bank"
        viewBox="0 0 240 12"
        preserveAspectRatio="xMidYMax slice"
      >
        <path fill="var(--grass)" d="M0 7h240v5H0z" />
        <path fill="var(--shade)" d="M0 7h240v3H0z" />
        <path fill="currentColor" d="M0 6h240v2H0z" />
        <path fill="var(--tips)" d="M0 7h240v1H0z" />
        {Array.from({ length: 6 }, (_, i) => (
          <use key={i} href="/profile-pixels.svg#sprigs" x={i * 40} />
        ))}
      </svg>
    </div>
  );
}
