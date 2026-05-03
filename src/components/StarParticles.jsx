import React from 'react';

const StarParticles = ({ color = 'white' }) => {
  const stars = [
    { size: 2, top: '8%', left: '15%', delay: '0s', duration: '3s' },
    { size: 3, top: '12%', left: '75%', delay: '0.5s', duration: '4s' },
    { size: 2, top: '20%', left: '45%', delay: '1s', duration: '3.5s' },
    { size: 4, top: '25%', left: '85%', delay: '0.3s', duration: '5s' },
    { size: 2, top: '30%', left: '25%', delay: '1.5s', duration: '3s' },
    { size: 3, top: '35%', left: '60%', delay: '0.8s', duration: '4.5s' },
    { size: 2, top: '42%', left: '10%', delay: '2s', duration: '3.5s' },
    { size: 5, top: '48%', left: '50%', delay: '0.2s', duration: '5.5s' },
    { size: 2, top: '55%', left: '80%', delay: '1.2s', duration: '3s' },
    { size: 3, top: '60%', left: '30%', delay: '0.7s', duration: '4s' },
    { size: 2, top: '65%', left: '70%', delay: '1.8s', duration: '3.5s' },
    { size: 4, top: '72%', left: '20%', delay: '0.4s', duration: '5s' },
    { size: 2, top: '78%', left: '55%', delay: '2.2s', duration: '3s' },
    { size: 3, top: '82%', left: '90%', delay: '0.9s', duration: '4.5s' },
    { size: 2, top: '88%', left: '40%', delay: '1.6s', duration: '3.5s' },
    { size: 3, top: '15%', left: '55%', delay: '0.6s', duration: '4s' },
    { size: 2, top: '45%', left: '35%', delay: '1.3s', duration: '3s' },
    { size: 4, top: '70%', left: '65%', delay: '0.1s', duration: '5s' },
    { size: 2, top: '92%', left: '15%', delay: '2.5s', duration: '3.5s' },
    { size: 3, top: '5%', left: '40%', delay: '0.3s', duration: '4.5s' },
    { size: 2, top: '38%', left: '92%', delay: '1.9s', duration: '3s' },
    { size: 5, top: '52%', left: '5%', delay: '0.7s', duration: '6s' },
    { size: 2, top: '75%', left: '48%', delay: '2.1s', duration: '3.5s' },
    { size: 3, top: '95%', left: '72%', delay: '0.5s', duration: '4s' },
    { size: 2, top: '28%', left: '68%', delay: '1.4s', duration: '3s' },
    { size: 4, top: '58%', left: '12%', delay: '0.2s', duration: '5.5s' },
    { size: 2, top: '85%', left: '85%', delay: '1.7s', duration: '3.5s' },
    { size: 3, top: '18%', left: '22%', delay: '2.3s', duration: '4s' },
    { size: 2, top: '50%', left: '78%', delay: '0.8s', duration: '3s' },
    { size: 3, top: '33%', left: '52%', delay: '1.1s', duration: '4.5s' },
  ];

  const shootingStars = [
    { top: '15%', left: '20%', delay: '2s', duration: '8s', angle: '-45deg' },
    { top: '40%', left: '60%', delay: '5s', duration: '10s', angle: '-30deg' },
    { top: '65%', left: '30%', delay: '8s', duration: '9s', angle: '-50deg' },
  ];

  const isPurple = color === 'purple';
  const starBg = isPurple ? '#A052FF' : 'white';
  const starShadow = isPurple ? '0 0 6px rgba(160,82,255,0.6)' : '0 0 6px rgba(255,255,255,0.5)';
  const gradientStart = isPurple ? 'rgba(160,82,255,0.8)' : 'rgba(255,255,255,0.8)';
  const animName = isPurple ? 'starTwinklePurple' : 'starTwinkle';

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {stars.map((star, i) => (
        <div
          key={i}
          className="absolute rounded-full"
          style={{
            width: `${star.size}px`,
            height: `${star.size}px`,
            top: star.top,
            left: star.left,
            backgroundColor: starBg,
            boxShadow: starShadow,
            animation: `${animName} ${star.duration} ease-in-out ${star.delay} infinite`,
          }}
        />
      ))}
      {shootingStars.map((star, i) => (
        <div
          key={`shooting-${i}`}
          className="absolute"
          style={{
            top: star.top,
            left: star.left,
            width: '80px',
            height: '1px',
            background: `linear-gradient(to right, ${gradientStart}, transparent)`,
            transform: `rotate(${star.angle})`,
            animation: `shootingStar ${star.duration} ease-in ${star.delay} infinite`,
            opacity: 0,
          }}
        />
      ))}
      <style>{`
        @keyframes starTwinkle {
          0%, 100% { opacity: 0.15; transform: scale(1); }
          50% { opacity: 0.8; transform: scale(1.5); }
        }
        @keyframes starTwinklePurple {
          0%, 100% { opacity: 0.2; transform: scale(1); }
          50% { opacity: 1; transform: scale(1.8); }
        }
        @keyframes shootingStar {
          0% { opacity: 0; transform: rotate(-45deg) translateX(0); }
          2% { opacity: 1; }
          8% { opacity: 0; transform: rotate(-45deg) translateX(200px); }
          100% { opacity: 0; }
        }
      `}</style>
    </div>
  );
};

export default StarParticles;
