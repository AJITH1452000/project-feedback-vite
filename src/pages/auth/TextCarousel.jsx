import { useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import { Pause, Play } from 'lucide-react';
import { login as loginStyles } from '../../styles/login.js';

const SLIDES = [
  {
    line1: 'Better feedback.',
    line2: 'Stronger teams.',
    description: 'Recognize great work and help your people grow.',
  },
  {
    line1: 'Celebrate progress.',
    line2: 'Recognize talent.',
    description: 'Make every contribution visible and meaningful.',
  },
  {
    line1: 'Clear goals.',
    line2: 'Real growth.',
    description: 'Turn project feedback into meaningful development.',
  },
];

export default function TextCarousel() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return undefined;
    const timer = setInterval(() => {
      setIndex((current) => (current + 1) % SLIDES.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [paused]);

  const active = SLIDES[index];

  return (
    <Box sx={loginStyles.carouselWrap} aria-roledescription="carousel" aria-label="ProFeed highlights">
      <Box key={index} sx={loginStyles.slideContent} aria-live="polite">
        <Typography sx={loginStyles.slideLine1}>{active.line1}</Typography>
        <Typography sx={loginStyles.slideLine2}>{active.line2}</Typography>
        <Typography sx={loginStyles.slideDesc}>{active.description}</Typography>
      </Box>

      <Box sx={loginStyles.carouselFooter}>
        <Box sx={loginStyles.dotsRow} role="tablist" aria-label="Slide selector">
          {SLIDES.map((slide, slideIdx) => {
            const isActive = slideIdx === index;
            return (
              <Box
                key={slide.line1}
                component="button"
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`Slide ${slideIdx + 1}: ${slide.line1} ${slide.line2}`}
                onClick={() => setIndex(slideIdx)}
                sx={loginStyles.dotBtn(isActive)}
              />
            );
          })}
        </Box>

        <IconButton
          size="small"
          sx={loginStyles.playToggle}
          onClick={() => setPaused((prev) => !prev)}
          aria-label={paused ? 'Play carousel' : 'Pause carousel'}
        >
          {paused ? <Play size={13} fill="currentColor" /> : <Pause size={13} fill="currentColor" />}
        </IconButton>
      </Box>
    </Box>
  );
}
