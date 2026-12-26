import { Carousel } from "../Carousel";
export function Hero() {
  return (
    <section className="hero-area-3 rr-bg-primary" id="home">
      <div className="page-container rr-container-1900">
        <div className="hero-area-3-inner">
          <div className="hero-3-content">
            <div className="section-title-wrapper">
              <div className="address-wrapper fade-anim">
                <span className="address">
                  <a href="#about">
                    {" Prescribe "}
                    <br />
                    {" Healthcare for doctors "}
                    <br />
                    {" Clinical preview "}
                    <span className="icon">
                      <img
                        className="first show-light"
                        src="/images/original/icon-1.webp"
                        alt=""
                      />
                      <img
                        className="second show-light"
                        src="/images/original/icon-1.webp"
                        alt=""
                      />
                    </span>
                  </a>
                </span>
              </div>
              <div className="title-wrapper">
                <h1 className="section-title fade-anim" aria-label="Your practice. Your patients. Connected.">
                  <span>{"Your"}</span>
                  <video
                    className="hero-video"
                    loop={true}
                    muted={true}
                    autoPlay={true}
                    playsInline={true}
                  >
                    <source src="/video/reel-teaser.mp4" type="video/mp4" />
                  </video>
                  {"practice. "}
                  <br />
                  {"Your "}
                  <span>{"patients. "}</span>
                  <br />
                  {"Connected."}
                </h1>
              </div>
            </div>
            <div className="btn-wrapper fade-anim">
              <a href="#register" className="rr-btn">
                <span className="btn-wrap">
                  <span className="text-one">{"Join Prescribe"}</span>
                  <span className="text-two">{"Join Prescribe"}</span>
                </span>
              </a>
            </div>
            <div className="meta-list fade-anim">
              <ul>
                <li>{"© 2026"}</li>
                <li>
                  <span>{"A"}</span>
                  {" professional workspace "}
                  <br />
                  {" for "}
                  <span>{"doctors"}</span>
                </li>
              </ul>
            </div>
          </div>
          <div className="hero-3-thumb parallax-view">
            <img
              src="/images/original/gallery-s-2.webp"
              alt="Abstract layered portrait"
              data-speed="0.5"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
