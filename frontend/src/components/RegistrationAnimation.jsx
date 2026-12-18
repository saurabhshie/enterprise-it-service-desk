
function RegistrationAnimation() {
  return (
    <div className="registration-animation">

      {/* Deep space atmosphere */}
      <div className="ring-atmosphere"></div>

      {/* Large floating glass rings */}
      <div className="ring-scene">

        <div className="ring-object ring-one">
          <div className="ring-inner"></div>
        </div>

        <div className="ring-object ring-two">
          <div className="ring-inner"></div>
        </div>

        <div className="ring-object ring-three">
          <div className="ring-inner"></div>
        </div>

        <div className="ring-object ring-four">
          <div className="ring-inner"></div>
        </div>

      </div>

      {/* Soft ambient lighting */}
      <div className="ring-light ring-light-one"></div>
      <div className="ring-light ring-light-two"></div>

      {/* Background depth */}
      <div className="ring-depth"></div>

    </div>
  );
}

export default RegistrationAnimation;
