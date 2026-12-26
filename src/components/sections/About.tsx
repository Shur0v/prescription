import { Carousel } from "../Carousel";
export function About() {
  return (
    <div className="about-area-3 rr-bg-primary mb--1" id="about">
      <div className="page-container rr-container-1900">
        <div className="about-area-3-inner">
          <div className="meta-3-wrapper-box">
            <div className="meta-3-box fade-anim" data-delay="0.30">
              <p className="text">
                {"Prescription "}
                <br />
                {" layouts"}
              </p>
              <span className="number">
                {"4"}
                <span className="icon" aria-hidden="true" />
              </span>
            </div>
            <div className="meta-3-box fade-anim" data-delay="0.45">
              <p className="text">
                {"Document "}
                <br />
                {" sizes"}
              </p>
              <span className="number">{"2"}</span>
            </div>
            <div className="meta-3-box fade-anim" data-delay="0.60">
              <p className="text">
                {"Clinical "}
                <br />
                {" workspace"}
              </p>
              <span className="number">{"1"}</span>
            </div>
          </div>
          <div className="section-content-wrapper fade-anim" data-delay="0.75">
            <div className="about-3-section-content">
              <div className="section-title-wrapper">
                <div className="subtitle-wrapper">
                  <span className="section-subtitle">{"Built for doctors"}</span>
                </div>
              </div>
              <div className="text-wrapper">
                <p className="text">
                  {
                    "Prescribe brings the essentials of a modern medical practice into one workspace. Write clear prescriptions, organize patient histories and manage your clinic day with your professional identity at the centre."
                  }
                </p>
              </div>
            </div>
            <div className="about-3-btn-wrapper">
              <a href="#services" className="rr-btn-plus">
                <span className="icon">{"+"}</span>
                <span className="btn-wrap">
                  <span className="text-one">{"Explore Prescribe"}</span>
                  <span className="text-two">{"Explore Prescribe"}</span>
                </span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
