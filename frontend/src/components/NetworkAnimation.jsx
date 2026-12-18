
function NetworkAnimation({ mousePosition }) {

  const stars = Array.from({ length: 90 }, (_, index) => ({
    id: index,
    left: `${(index * 37.7 + 13) % 100}%`,
    top: `${(index * 61.3 + 7) % 100}%`,
    size: index % 5 === 0 ? 3 : index % 3 === 0 ? 2 : 1,
    delay: `${(index % 12) * 0.4}s`,
    duration: `${2 + (index % 5)}s`,
  }));

  return (
    <div className="network-animation galaxy-animation">

      {/* Interactive mouse glow */}
      <div
        className="galaxy-mouse-glow"
        style={{
          left: `${(mousePosition.x + 1) * 50}%`,
          top: `${(mousePosition.y + 1) * 50}%`,
        }}
      />

      {/* Cosmic background glow */}
      <div
        className="galaxy-nebula"
        style={{
          transform: `translate(${mousePosition.x * -15}px, ${mousePosition.y * -15}px)`,
        }}
      />

      <div className="galaxy-core"></div>

      {/* Twinkling stars */}
      <div
        className="galaxy-stars"
        style={{
          transform: `translate(${mousePosition.x * 8}px, ${mousePosition.y * 8}px)`,
        }}
      >
        {stars.map((star) => (
          <span
            key={star.id}
            className="galaxy-star"
            style={{
              left: star.left,
              top: star.top,
              width: `${star.size}px`,
              height: `${star.size}px`,
              animationDelay: star.delay,
              animationDuration: star.duration,
            }}
          />
        ))}
      </div>

      {/* Galaxy constellation network */}
      <svg
        className="network-svg galaxy-svg"
        viewBox="0 0 800 600"
        preserveAspectRatio="xMidYMid slice"
        style={{
          transform: `translate(${mousePosition.x * 5}px, ${mousePosition.y * 5}px)`,
        }}
      >
        <defs>
          <filter id="galaxyGlow">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <g className="network-lines">
          <path d="M100 120 L260 190 L420 100 L600 180 L730 100" />
          <path d="M100 120 L180 340 L350 300 L600 180" />
          <path d="M180 340 L100 520 L350 470 L520 380" />
          <path d="M350 300 L420 100" />
          <path d="M350 300 L520 380 L730 470" />
          <path d="M600 180 L520 380 L600 540" />
          <path d="M350 470 L520 380 L730 470" />
          <path d="M260 190 L350 300 L520 380" />
          <path d="M420 100 L520 380" />
        </g>

        <g className="network-nodes" filter="url(#galaxyGlow)">
          <circle cx="100" cy="120" r="5" />
          <circle cx="260" cy="190" r="5" />
          <circle cx="420" cy="100" r="7" />
          <circle cx="600" cy="180" r="6" />
          <circle cx="730" cy="100" r="4" />
          <circle cx="180" cy="340" r="6" />
          <circle cx="350" cy="300" r="8" />
          <circle cx="520" cy="380" r="6" />
          <circle cx="100" cy="520" r="4" />
          <circle cx="350" cy="470" r="5" />
          <circle cx="600" cy="540" r="5" />
          <circle cx="730" cy="470" r="5" />
        </g>

        {/* Moving cosmic light */}
        <g className="network-particles" filter="url(#galaxyGlow)">

          <circle r="4" fill="#ffffff">
            <animateMotion
              dur="5s"
              repeatCount="indefinite"
              path="M100 120 L260 190 L420 100 L600 180"
            />
          </circle>

          <circle r="3" fill="#38bdf8">
            <animateMotion
              dur="7s"
              repeatCount="indefinite"
              path="M180 340 L350 300 L520 380 L730 470"
            />
          </circle>

          <circle r="4" fill="#93c5fd">
            <animateMotion
              dur="6s"
              repeatCount="indefinite"
              path="M100 520 L350 470 L520 380 L600 180"
            />
          </circle>

        </g>
      </svg>

      <div className="network-glow galaxy-glow"></div>

    </div>
  );
}

export default NetworkAnimation;
