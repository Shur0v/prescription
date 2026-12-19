import { Carousel } from "../Carousel";
export function About() {
  return (
    <div className="about-area-3 rr-bg-primary mb--1" id="about">
      <div className="page-container rr-container-1900">
        <div className="about-area-3-inner">
          <div className="meta-3-wrapper-box">
            <div className="meta-3-box fade-anim" data-delay="0.30">
              <p className="text">
                {"Years of "}
                <br />
                {" experience"}
              </p>
              <span className="number">
                {"15"}
                <span className="icon">{"+"}</span>
              </span>
            </div>
            <div className="meta-3-box fade-anim" data-delay="0.45">
              <p className="text">
                {"Crafted digital "}
                <br />
                {" products"}
              </p>
              <span className="number">{"215"}</span>
            </div>
            <div className="meta-3-box fade-anim" data-delay="0.60">
              <p className="text">
                {"Skilled team "}
                <br />
                {" players"}
              </p>
              <span className="number">{"70"}</span>
            </div>
          </div>
          <div className="section-content-wrapper fade-anim" data-delay="0.75">
            <div className="about-3-section-content">
              <div className="section-title-wrapper">
                <div className="subtitle-wrapper">
                  <span className="section-subtitle">{"Who we are"}</span>
                </div>
              </div>
              <div className="text-wrapper">
                <p className="text">
                  {
                    "We are an award winning brand design and development agency in Serbia set up in 2017 who crafts product. We work closely with our team of senior designers, and developers. Get full-service creative with full-service care."
                  }
                </p>
              </div>
            </div>
            <div className="about-3-btn-wrapper">
              <a href="#about" className="rr-btn-plus">
                <span className="icon">{"+"}</span>
                <span className="btn-wrap">
                  <span className="text-one">{"Learn more"}</span>
                  <span className="text-two">{"Learn more"}</span>
                </span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
