import React, { useId } from 'react';

// The rating is an illustration. Only the status message is announced.
export default function RatingLoader({ label = 'Loading feedback', theme = 'light', section = false, delayMs = 0 }) {
  const uid = 'rating' + useId().replace(/:/g, '') + '-';
  const paint = (name) => 'url(#' + uid + name + ')';
  const star = '#' + uid + 'star';
  return (
    <div
      role="status"
      aria-atomic="true"
      className="pf-rating"
      data-theme={theme}
      data-section={section || undefined}
      style={{ '--wait': delayMs + 'ms' }}
    >
      <style>{styles}</style>
      <div className="pf-rating-body">
        <svg aria-hidden="true" focusable="false" viewBox="0 0 360 245">
          <defs>
            <radialGradient id={uid + 'violet'} cx=".27" cy=".03" r="1.1">
              <stop stopColor="#c49bff" />
              <stop offset=".29" stopColor="#9866ff" />
              <stop offset=".69" stopColor="#6741f7" />
              <stop offset=".91" stopColor="#482be0" />
              <stop offset="1" stopColor="#7461ff" />
            </radialGradient>
            <linearGradient id={uid + 'rim'} x2=".2" y2="1">
              <stop stopColor="#faeaff" />
              <stop offset=".47" stopColor="#886aff" />
              <stop offset="1" stopColor="#3922ba" />
            </linearGradient>
            <linearGradient id={uid + 'gold'} x1=".18" x2=".66" y2="1">
              <stop stopColor="#fff6a5" />
              <stop offset=".35" stopColor="#ffda43" />
              <stop offset=".72" stopColor="#ffb108" />
              <stop offset="1" stopColor="#ff9100" />
            </linearGradient>
            <linearGradient id={uid + 'empty'} x2=".25" y2="1">
              <stop stopColor="var(--ice)" />
              <stop offset="1" stopColor="var(--shade)" />
            </linearGradient>
            <radialGradient id={uid + 'blush'}>
              <stop stopColor="#ff99ce" />
              <stop offset="1" stopColor="#ff78c1" stopOpacity="0" />
            </radialGradient>
            <radialGradient id={uid + 'shadow'}>
              <stop stopColor="#4928bf" stopOpacity=".23" />
              <stop offset="1" stopColor="#6547e7" stopOpacity="0" />
            </radialGradient>
            <filter id={uid + 'soft'} x="-60%" y="-60%" width="220%" height="240%" colorInterpolationFilters="sRGB">
              <feDropShadow dy="6" stdDeviation="5" floodColor="#422697" floodOpacity=".15" />
            </filter>
            <path
              id={uid + 'star'}
              d="M-4-18Q0-26 4-18L7.9-10.4Q8.5-9.4 10-9.2L18.5-7.8Q27-6.5 20-.1L14.1 5.7Q13.3 6.6 13.5 8L14.9 16.4Q16.3 25 8.6 20.8L1.4 17Q0 16.2-1.4 17L-8.6 20.8Q-16.3 25-14.9 16.4L-13.5 8Q-13.3 6.6-14.1 5.7L-20-.1Q-27-6.5-18.5-7.8L-10-9.2Q-8.5-9.4-7.9-10.4Z"
            />
            <path id={uid + 'spark'} d="M0-12Q1.6-1.7 11 0Q1.6 1.7 0 12Q-1.6 1.7-11 0Q-1.6-1.7 0-12Z" />
          </defs>

          <ellipse className="pr-shadow" cx="180" cy="162" rx="71" ry="8" fill={paint('shadow')} />
          {[
            [72, 75, 1, '#ffbd16'],
            [280, 46, 0.93, '#9970ff'],
            [295, 62, 0.48, '#ad8dff'],
            [269, 134, 0.76, '#ffbc24'],
            [100, 129, 0.58, '#9275ff'],
          ].map(([x, y, k, color], i) => (
            <g key={x} transform={`translate(${x} ${y}) scale(${k})`}>
              <use className="pr-spark" style={{ '--time': -i * 0.33 + 's' }} href={'#' + uid + 'spark'} fill={color} />
            </g>
          ))}
          <g className="pr-mascot">
            <path
              d="M154 30H206Q245 30 245 69V88Q245 128 206 128H165L141 143Q134 147 135 139L137 124Q115 118 115 88V69Q115 30 154 30Z"
              fill={paint('violet')}
              stroke={paint('rim')}
              strokeWidth="2.3"
              filter={paint('soft')}
            />
            <path
              d="M124 58Q130 36 157 36H181"
              stroke="#fff"
              opacity=".36"
              strokeWidth="3.5"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M130 48Q135 42 143 40"
              stroke="#fff"
              opacity=".6"
              strokeWidth="3.3"
              strokeLinecap="round"
              fill="none"
            />
            <g className="pr-face">
              {[154, 206].map((x, i) => (
                <g key={x} transform={`translate(${x} 74)`}>
                  <ellipse cx={i ? 10 : -10} cy="15" rx="13" ry="7.5" fill={paint('blush')} />
                  <g className="pr-eyes">
                    <ellipse rx="6" ry="9.3" fill="#fff" />
                  </g>
                  <g className="pr-joy">
                    <path d="M-8 2Q0-12 8 2" fill="none" stroke="#fff" strokeWidth="6.5" strokeLinecap="round" />
                  </g>
                  <g className="pr-wow">
                    <use href={star} transform="scale(.64)" fill={paint('gold')} stroke="#fff6ba" strokeWidth="1.7" />
                  </g>
                </g>
              ))}
              <path
                className="pr-smile"
                d="M170 91Q180 102 190 91"
                stroke="#fff"
                strokeWidth="4.7"
                fill="none"
                strokeLinecap="round"
              />
              <g className="pr-laugh">
                <path d="M165 91Q165 88 169 89Q180 91 191 89Q195 88 195 91C194 113 166 113 165 91" fill="#2a196f" />
                <path d="M171 102Q180 95 189 102Q180 111 171 102" fill="#ff86ad" />
                <path d="M168 89Q180 91 192 89Q191 94 180 94Q169 94 168 89" fill="white" />
              </g>
            </g>
          </g>

          {Array.from({ length: 14 }, (_, i) => {
            const angle = (((i * 360) / 14) * Math.PI) / 180;
            const x = Math.cos(angle),
              y = Math.sin(angle);
            return (
              <g key={i} transform={`translate(${180 + 66 * x} ${80 + 48 * y})`}>
                <g className="pr-burst" style={{ '--x': x * (55 + 16 * (i % 3)) + 'px', '--y': y * 41 + 'px' }}>
                  <rect
                    x="-2.5"
                    y="-5"
                    width="5"
                    height={i % 2 ? 10 : 5}
                    rx="2.5"
                    transform={'rotate(' + i * 51 + ')'}
                    fill={['#a47bff', '#ffad12', '#3acbea', '#ff80a8'][i % 4]}
                  />
                </g>
              </g>
            );
          })}

          {[0, 1, 2, 3, 4].map((i) => (
            <g key={i} transform={`translate(${68 + 56 * i} 205)`}>
              <g className="pr-bounce" style={{ '--n': i, '--light': 'pr-light' + i }}>
                <use href={star} fill="var(--edge)" y="2.6" />
                <use href={star} fill={paint('empty')} />
                <g className="pr-reset">
                  <g className="pr-fill">
                    <use href={star} fill="#ed8801" y="2.6" />
                    <use href={star} fill={paint('gold')} stroke="#ffc038" strokeWidth=".7" />
                    <path
                      d="M-17-5L-10-6M-5-10L-1-18"
                      stroke="#fff7b2"
                      strokeWidth="2.3"
                      strokeLinecap="round"
                      fill="none"
                    />
                  </g>
                </g>
              </g>
            </g>
          ))}
        </svg>
        <div className="pf-rating-label">
          {label}
          <span aria-hidden="true">
            <i>.</i>
            <i>.</i>
            <i>.</i>
          </span>
        </div>
      </div>
    </div>
  );
}

const styles = `
.pf-rating {
  --ice:#ebeafa; --shade:#d9daf2; --edge:#c8c9e8;
  --base:#fafaff; --ink:#222044; --glow:#eae5ff;
  position:fixed; inset:0; width:100%; height:100dvh; z-index:1300;
  padding:16px; box-sizing:border-box;
  display:flex; align-items:center; justify-content:center; text-align:center; color:var(--ink);
  background:radial-gradient(ellipse 310px 230px at 50% 46%,var(--glow),transparent),var(--base);
  font-family:Manrope,Inter,system-ui,sans-serif;
}
.pf-rating[data-theme=dark] {
  --ice:#454467; --shade:#343451; --edge:#2b2946;
  --base:#101125; --ink:#f6f6ff; --glow:#302554;
}
.pf-rating[data-section] {
  position:relative; inset:auto; z-index:auto; width:100%; height:auto;
  min-height:var(--ef-height,60dvh); flex:1; background:transparent;
}
.pf-rating-body { width:min(100%,360px); min-width:0; margin:0 auto; animation:pr-in .16s var(--wait) backwards; }
.pf-rating svg { display:block; width:min(100%,340px,79vh); margin:auto; overflow:visible; }
.pf-rating[data-section] svg { max-width:246px; }
.pf-rating-label { margin:12px auto 0; font-size:clamp(17px,4.7vw,20px); letter-spacing:-.03em; line-height:1.4; font-weight:700; }
.pf-rating[data-section] .pf-rating-label { font-size:16px; }
.pf-rating-label i { display:inline-block; font-style:normal; color:#9073ff; margin-left:1px; animation:pr-dot 1.2s ease-in-out infinite; }
.pf-rating-label i:nth-child(2) {animation-delay:.14s}
.pf-rating-label i:nth-child(3) {animation-delay:.28s}
.pf-rating svg * {transform-box:fill-box;transform-origin:center}
.pf-rating .pr-mascot { animation:pr-float 3.6s ease-in-out infinite; }
.pf-rating .pr-face { animation:pr-look 3.6s ease-in-out infinite; }
.pf-rating .pr-eyes { animation:pr-blink 3.6s ease-in-out infinite; }
.pf-rating .pr-joy { opacity:0; animation:pr-joy 3.6s ease infinite; }
.pf-rating .pr-wow { opacity:0; animation:pr-wow 3.6s ease infinite; }
.pf-rating .pr-smile { animation:pr-smile 3.6s ease infinite; }
.pf-rating .pr-laugh {opacity:0; animation:pr-laugh 3.6s ease infinite}
.pf-rating .pr-shadow { animation:pr-shadow 3.6s ease-in-out infinite; }
.pf-rating .pr-burst {opacity:0;animation:pr-confetti 3.6s ease-out infinite}
.pf-rating .pr-spark { animation:pr-twinkle 1.8s var(--time) ease-in-out infinite; }
.pf-rating .pr-bounce { animation:pr-bounce 3.6s calc(var(--n) * .345s) ease-in-out infinite; }
.pf-rating .pr-fill {animation:var(--light) 3.6s ease-out infinite}
.pf-rating .pr-reset {animation:pr-reset 3.6s ease-in-out infinite}
@keyframes pr-in {from{opacity:0}}
@keyframes pr-dot {0%,40%,100%{transform:translateY(0)} 20%{transform:translateY(-4px)}}
@keyframes pr-float {
  0%,100%{transform:translateY(0) rotate(-5deg)}
  23%{transform:translateY(-6px) rotate(0deg)}
  38%{transform:translateY(0) rotate(5deg)}
  42%{transform:translateY(3px) scale(1.04,.93)}
  49%{transform:translateY(-12px) scale(1.07)}
  58%{transform:translateY(-3px) scale(1.02)}
  73%{transform:translateY(-7px) rotate(-3deg)}
}
@keyframes pr-look {0%,100%{transform:translate(-5px,3px)} 39%{transform:translate(5px,3px)} 49%,78%{transform:translate(0,-2px)}}
@keyframes pr-shadow {0%,38%,100%{transform:scale(1)} 49%,73%{transform:scale(.7);opacity:.55}}
@keyframes pr-blink {0%,19%,87%,100%{transform:scaleY(1)} 22%,84%{transform:scaleY(0)}}
@keyframes pr-joy {0%,20%,45%,84%,100%{opacity:0} 22%,43%,74%,82%{opacity:1} 71%{opacity:0}}
@keyframes pr-wow {0%,42%,75%,100%{opacity:0;transform:scale(.1)} 46%{opacity:1;transform:scale(1.15) rotate(-10deg)} 54%,71%{opacity:1;transform:scale(1)}}
@keyframes pr-smile {0%,22%,84%,100%{opacity:1} 24%,82%{opacity:0}}
@keyframes pr-laugh {0%,22%,84%,100%{opacity:0;transform:scale(.4)} 25%,82%{opacity:1;transform:scale(1)}}
@keyframes pr-confetti {0%,44%,71%,100%{opacity:0} 45%{transform:scale(.2);opacity:0} 49%{opacity:1} 68%,71%{transform:translate(var(--x),var(--y)) rotate(160deg);opacity:0}}
@keyframes pr-twinkle {0%,100%{transform:scale(.55);opacity:.5} 50%{transform:scale(1.1) rotate(15deg);opacity:1}}
@keyframes pr-bounce {0%,12%,100%{transform:none} 5%{transform:translateY(-7px) scale(1.12) rotate(-6deg)} 9%{transform:translateY(1px) scale(.97)}}
@keyframes pr-light0 {0%,0.1%{opacity:0} 4.0%,100%{opacity:1}}
@keyframes pr-light1 {0%,9.68%{opacity:0} 13.58%,100%{opacity:1}}
@keyframes pr-light2 {0%,19.26%{opacity:0} 23.16%,100%{opacity:1}}
@keyframes pr-light3 {0%,28.840000000000003%{opacity:0} 32.74%,100%{opacity:1}}
@keyframes pr-light4 {0%,38.42%{opacity:0} 42.32%,100%{opacity:1}}
@keyframes pr-reset {0%,84%{opacity:1} 92%,100%{opacity:0}}
@media(prefers-reduced-motion:reduce){.pf-rating .pf-rating-body,.pf-rating svg *,.pf-rating-label i{animation:none}}
`;
