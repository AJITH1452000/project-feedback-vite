import React, { useId, useLayoutEffect, useRef } from 'react';

export default function FeedbackResult({
  status,
  rating,
  onClose,
  onRetry,
  title,
  message,
  theme = 'light',
  inline = false,
}) {
  const uid = 'result' + useId().replace(/:/g, '') + '-';
  const paint = (key) => 'url(#' + uid + key + ')';
  const dialog = useRef(null);
  const ok = status === 'success';
  const scored = Number.isInteger(rating) && rating >= 1 && rating <= 5;
  const show = ok || status === 'error';

  useLayoutEffect(() => {
    const node = dialog.current;
    if (!node || inline || !show) return undefined;
    node.showModal();
    return () => {
      if (node.open) node.close();
    };
  }, [show, inline]);

  if (!show) return null;

  function act(callback) {
    if (!inline) dialog.current?.close();
    callback?.();
  }

  const Panel = inline ? 'section' : 'dialog';
  return (
    <Panel
      ref={dialog}
      className="feedback-result"
      data-theme={theme}
      aria-labelledby={uid + 'title'}
      aria-describedby={uid + 'message'}
      onCancel={(e) => {
        e.preventDefault();
        act(onClose);
      }}
    >
      <style>{css}</style>
      <div className="fr-body" key={status} data-result={status}>
        {scored && (
          <svg className="fr-stars" viewBox="0 0 360 142" role="img" aria-label={`Your rating: ${rating} out of 5`}>
            <defs>
              <path
                id={uid + 'star'}
                d="M-4-22Q0-30 4-22L10-11L22-9Q31-8 24-1L15.5 7.5L17.5 20Q19 29 11 24L0 18.5L-11 24Q-19 29-17.5 20L-15.5 7.5L-24-1Q-31-8-22-9L-10-11Z"
              />
              <linearGradient id={uid + 'gold'} x1=".25" y1=".03" x2=".69" y2="1">
                <stop stopColor="#fff7a1" />
                <stop offset=".29" stopColor="#ffdf4b" />
                <stop offset=".65" stopColor="#ffbd10" />
                <stop offset="1" stopColor="#ff9216" />
              </linearGradient>
              <linearGradient id={uid + 'gloss'} x2="1" y2="0">
                <stop stopColor="#fff" stopOpacity="0" />
                <stop offset=".5" stopColor="#fff" stopOpacity=".94" />
                <stop offset="1" stopColor="#fff" stopOpacity="0" />
              </linearGradient>
              <radialGradient id={uid + 'shade'}>
                <stop stopColor="#a8630b" stopOpacity=".21" />
                <stop offset="1" stopColor="#a8630b" stopOpacity="0" />
              </radialGradient>
              <clipPath id={uid + 'cut'}>
                <use href={'#' + uid + 'star'} />
              </clipPath>
              <path id={uid + 'spark'} d="M0-9Q1-1 8 0Q1 1 0 9Q-1 1-8 0Q-1-1 0-9Z" />
            </defs>
            <g className={ok ? 'fr-reveal' : 'fr-wobble'}>
              {[0, 1, 2, 3, 4].map((i) => {
                const lit = i < rating;
                const distance = Math.abs(2 - i);
                return (
                  <g
                    key={i}
                    transform={`translate(${180 + (i - 2) * 65} ${62 + distance * distance * 5})`}
                    style={{ '--delay': 90 + i * 135 + 'ms', '--shine': 880 + 110 * i + 'ms' }}
                  >
                    <ellipse cy="42" rx="28" ry="5.5" fill={paint('shade')} />
                    <g transform={`rotate(${(i - 2) * 7}) scale(${1.15 - distance * 0.115})`}>
                      <g className={lit ? 'fr-lit' : 'fr-empty'}>
                        <use href={'#' + uid + 'star'} fill={lit ? '#e9850a' : 'var(--line)'} y="3.1" />
                        <use
                          href={'#' + uid + 'star'}
                          fill={lit ? paint('gold') : 'var(--empty)'}
                          stroke={lit ? '#ffbe23' : 'var(--line)'}
                          strokeWidth="1"
                        />
                        {lit && (
                          <>
                            <path
                              d="M-19-6L-11-7.5Q-8-8-6.5-11L-2-20"
                              stroke="#fffaaf"
                              strokeWidth="3"
                              strokeLinecap="round"
                              fill="none"
                            />
                            {ok && (
                              <g clipPath={paint('cut')}>
                                <path className="fr-glint" d="M-4-30H19L4 30H-19Z" fill={paint('gloss')} />
                              </g>
                            )}
                          </>
                        )}
                      </g>
                    </g>
                    {ok && lit && (
                      <g className="fr-fire">
                        <use href={'#' + uid + 'spark'} x="18" y="-28" fill="#ffb816" />
                        <circle cx="-20" cy="-28" r="2.7" fill="#ffce38" />
                        <circle cx="29" cy="12" r="2" fill="#f5a12f" />
                      </g>
                    )}
                  </g>
                );
              })}
            </g>
          </svg>
        )}
        <div className="fr-copy" role={ok ? 'status' : 'alert'} aria-atomic="true">
          <h2 id={uid + 'title'}>
            <svg aria-hidden="true" width="25" height="25" viewBox="0 0 28 28">
              <circle cx="14" cy="14" r="13" fill="var(--accent)" />
              <path
                className="fr-pen"
                d={ok ? 'M8 14L12 18L20 10' : 'M14 7.8V15M14 20V20.2'}
                stroke="white"
                strokeWidth="2.7"
                strokeLinecap="round"
                strokeLinejoin="round"
                pathLength="1"
                fill="none"
              />
            </svg>
            {title ?? (ok ? 'Feedback sent' : 'Feedback not sent')}
          </h2>
          <p id={uid + 'message'}>
            {message ?? (ok ? 'Thank you for sharing your feedback.' : 'Please check your connection and try again.')}
          </p>
        </div>
        <div className="fr-actions">
          {!ok && onRetry && (
            <button type="button" className="fr-secondary" onClick={() => act(onClose)}>
              Edit feedback
            </button>
          )}
          <button type="button" className="fr-primary" onClick={() => act(!ok && onRetry ? onRetry : onClose)}>
            {!ok && onRetry && (
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                width="16"
                height="16"
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2.1"
              >
                <path d="M3 4v6h6M3 10a9 9 0 1 1 1 7" />
              </svg>
            )}
            {ok ? 'Done' : onRetry ? 'Try again' : 'Edit feedback'}
          </button>
        </div>
      </div>
    </Panel>
  );
}

const css = `
.feedback-result{
  --paper:white;--ink:#181e39;--text:#59617a;--line:#e3e6f0;--soft:#f6f7fc;--empty:#dedff0;--purple:#6851ee;
  box-sizing:border-box;width:min(428px,calc(100% - 28px));background:var(--paper);color:var(--ink);
  padding:0;border-radius:22px;border:1px solid var(--line);text-align:left;font-family:Inter,system-ui,sans-serif;
  box-shadow:0 16px 46px #141f5010,0 3px 6px #141f5007
}
.feedback-result[data-theme=dark]{--paper:#1b2138;--ink:#fbfbff;--text:#c0c7df;--line:#363f5a;--soft:#242d48;--empty:#414967;--purple:#a08bff}
.feedback-result::backdrop{background:#10153165;backdrop-filter:blur(5px)}
.feedback-result .fr-body{--accent:#00b995;padding:25px;animation:fr-arrive .28s ease-out both}
.feedback-result [data-result=error]{--accent:#fa4766}
.feedback-result .fr-actions{display:flex;gap:10px;margin-top:21px;flex-wrap:wrap}
.feedback-result button{border:1px solid var(--line);border-radius:11px;background:var(--paper);color:var(--ink);min-height:44px;font:600 14px Inter,system-ui,sans-serif;letter-spacing:-.015em;display:flex;align-items:center;justify-content:center;gap:8px;flex:1 1 110px;cursor:pointer}
.feedback-result button.fr-primary{color:white;border:0;background:linear-gradient(115deg,#7154f4,#523edc);box-shadow:0 4px 9px #5741da26}
.feedback-result button:hover{filter:brightness(.95)}
.feedback-result button:focus-visible{outline:3px solid #9982ff;outline-offset:2px}
.feedback-result .fr-stars{width:min(100%,354px);margin:0 auto 8px;display:block;overflow:visible}
.feedback-result .fr-body{background:radial-gradient(ellipse 260px 150px at 50% 10%,var(--halo),transparent);border-radius:inherit;--halo:#fff3cd8c}
.feedback-result [data-result=error]{--halo:#ffedf244}
.feedback-result[data-theme=dark] .fr-body{--halo:#54403665}
.feedback-result[data-theme=dark] [data-result=error]{--halo:#592c4966}
.feedback-result .fr-copy{text-align:center}
.feedback-result h2{display:flex;justify-content:center;align-items:center;gap:9px;letter-spacing:-.04em;font:700 clamp(18px,4.8vw,23px)/1.3 Inter,system-ui,sans-serif;color:var(--ink);margin:0 0 9px}
.feedback-result h2 svg{flex:none}
.feedback-result p{font:400 14px/1.55 Inter,system-ui,sans-serif;color:var(--text);margin:0 auto;max-width:305px;min-height:44px;overflow-wrap:anywhere;text-wrap:balance}
.feedback-result .fr-stars *{transform-origin:center;transform-box:fill-box}
.fr-reveal .fr-lit{animation:fr-rise .68s var(--delay) both}
.fr-reveal .fr-empty{animation:fr-arrive .35s var(--delay) backwards}
.fr-fire{opacity:0;animation:fr-fire .8s calc(var(--delay) + .22s) ease-out}
.fr-glint{opacity:0;animation:fr-glint .48s var(--shine) ease-in-out}
.fr-wobble{animation:fr-wobble .58s .2s ease-out}
.fr-pen{stroke-dasharray:1;animation:fr-check .34s .45s ease-out backwards}
@keyframes fr-check{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
@keyframes fr-arrive{from{opacity:0;transform:translateY(8px)}}
@keyframes fr-rise{
  0%{transform:translateY(19px) rotate(-28deg) scale(.3);opacity:0}
  43%{transform:translateY(-9px) rotate(7deg) scale(1.16);opacity:1}
  68%{transform:translateY(2px) rotate(-3deg) scale(.95)}
  84%{transform:translateY(-2px) rotate(1deg) scale(1.03)}
  100%{transform:none}
}
@keyframes fr-wobble{0%,100%{transform:none}18%{transform:translateX(-7px) rotate(-1deg)}38%{transform:translateX(6px) rotate(1deg)}60%{transform:translateX(-4px)}80%{transform:translateX(2px)}}
@keyframes fr-fire{0%{opacity:0;transform:scale(.54)}32%{opacity:1}100%{transform:scale(1.42) translateY(-5px);opacity:0}}
@keyframes fr-glint{0%{opacity:0;transform:translateX(-40px)}50%{opacity:1}100%{opacity:0;transform:translateX(40px)}}
@media(max-width:480px){.feedback-result .fr-body{padding:18px}}
@media(prefers-reduced-motion:reduce){.feedback-result .fr-body,.feedback-result .fr-body *{animation:none!important}}
`;
