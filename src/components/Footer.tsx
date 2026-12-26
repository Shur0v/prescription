"use client";
import { Brand } from "./brand";
import { Newsletter } from "./Newsletter";
export function Footer() {
  return (
    <footer className="footer-area-3 rr-bg-primary" id="contact">
      <div className="page-container rr-container-1900">
        <div className="footer-3-area-inner">
          <div className="footer-3-link-box">
            <div className="footer-3-logo">
              <a href="#home" aria-label="Home">
                <Brand/>
              </a>
            </div>
            <ul className="footer-3-social ls-none">
              <li>
                <a href="#about">{"Overview"}</a>
              </li>
              <li>
                <a href="#services">{"Tools"}</a>
              </li>
              <li>
                <a href="#portfolio">{"Templates"}</a>
              </li>
              <li>
                <a href="#team">{"Practice"}</a>
              </li>
              <li>
                <a href="#testimonials">{"Workflows"}</a>
              </li>
            </ul>
          </div>
          <div className="footer-3-newsletter-box">
            <div className="footer-3-subscription-text">
              <div className="text-wrapper">
                <p className="text">
                  {"Join the clinician launch "}
                  <br />
                  {" and receive updates "}
                </p>
              </div>
            </div>
            <Newsletter />
          </div>
        </div>
      </div>
    </footer>
  );
}
